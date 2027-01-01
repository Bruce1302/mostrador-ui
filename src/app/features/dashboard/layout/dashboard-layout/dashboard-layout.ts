import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TiendaService } from '../../../../core/services/tienda-service';
import { AuthService } from '../../../../core/services/auth-service';
import { toast } from '@spartan-ng/brain/sonner';
import { BuscadorToolbar } from '../../../../shared/components/buscador-toolbar/buscador-toolbar';
import { CategoriaService } from '../../../../core/services/categoria-service';
import { Categoria, CategoriaRequest } from '../../../../core/models/categoria.model';
import { CategoriasPanel } from '../../../../shared/components/categorias-panel/categorias-panel';
import { OpcionesBar } from '../../components/opciones-bar/opciones-bar';
import { ProductosGrid } from '../../components/productos-grid/productos-grid';
import { ProductoService } from '../../../../core/services/producto-service';
import { Producto } from '../../../../core/models/producto.model';
import { CategoriaFormModal } from '../../components/categoria-form-modal/categoria-form-modal';
import { FiltrosModal, FiltrosProductos } from '../../../../shared/components/filtros-modal/filtros-modal';
import {
  GuardarPerfilPayload,
  TiendaPerfilModal,
} from '../../components/tienda-perfil-modal/tienda-perfil-modal';
import { GuardarProductoPayload, ProductoFormModal } from '../../components/producto-form-modal/producto-form-modal';
import { ConfirmarEliminarModal } from '../../components/confirmar-eliminar-modal/confirmar-eliminar-modal';
import { ProductoDetalleModal } from '../../../../shared/components/producto-detalle-modal/producto-detalle-modal';
import { aplicarColoresTienda } from '../../../../shared/utils/theme-color.util';

type AccionEliminar =
  | { tipo: 'producto'; id: string; nombre: string }
  | { tipo: 'categoria'; id: string; nombre: string };

@Component({
  imports: [
    BuscadorToolbar,
    CategoriasPanel,
    OpcionesBar,
    ProductosGrid,
    CategoriaFormModal,
    FiltrosModal,
    TiendaPerfilModal,
    ProductoFormModal,
    ConfirmarEliminarModal,
    ProductoDetalleModal,
  ],
  selector: 'app-dashboard-layout',
  styleUrl: './dashboard-layout.css',
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly tiendaService = inject(TiendaService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly productoService = inject(ProductoService);
  private readonly router = inject(Router);
  private searchTimeout?: ReturnType<typeof setTimeout>;

  readonly categorias = this.categoriaService.categorias;
  readonly categoriaActivaId = signal<string | null>(null);

  readonly productos = this.productoService.productos;
  readonly paginacion = this.productoService.paginacion;
  readonly cargandoProductos = signal<boolean>(false);

  readonly tienda = this.tiendaService.tienda;
  readonly terminoBusqueda = signal<string>('');

  readonly modalCategoriaAbierto = signal<boolean>(false);
  readonly categoriaSeleccionada = signal<Categoria | null>(null);
  readonly guardandoCategoria = signal<boolean>(false);

  readonly modalPerfilAbierto = signal<boolean>(false);
  readonly guardandoPerfil = signal<boolean>(false);

  readonly modalFiltrosAbierto = signal<boolean>(false);
  readonly filtrosProductos = signal<FiltrosProductos>({
    disponible: null,
    destacado: null,
    orden: 'recientes',
  });

  readonly modalProductoAbierto = signal<boolean>(false);
  readonly productoSeleccionado = signal<Producto | null>(null);
  readonly guardandoProducto = signal<boolean>(false);

  readonly itemAEliminar = signal<AccionEliminar | null>(null);
  readonly eliminandoItem = signal<boolean>(false);
  readonly productoDetalle = signal<Producto | null>(null);

  ngOnInit(): void {
    this.tiendaService.obtenerMiTienda().subscribe();
    this.categoriaService.listarCategorias().subscribe();
    this.cargarProductos(0);
  }

  constructor() {
    effect(() => {
      const t = this.tienda();
      if (t) {
        aplicarColoresTienda(t.colorPrimario, t.colorSecundario);
      }
    });
  }

  copiarLinkTienda(): void {
    const slug = this.tienda()?.slug;
    if (!slug) return;

    const url = `${window.location.origin}/${slug}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success('Link de tu tienda copiado al portapapeles');
    });
  }

  verVitrina(): void {
    const slug = this.tienda()?.slug;
    if (!slug) return;
    window.open(`/${slug}`, '_blank');
  }

  cerrarSesion(): void {
    this.tiendaService.limpiarEstado();
    this.authService.logout();
    this.router.navigate(['/dashboard/login']);
  }

  onBuscar(termino: string): void {
    this.terminoBusqueda.set(termino);
    clearTimeout(this.searchTimeout);

    // Si limpió el campo, recarga de inmediato
    if (!termino.trim()) {
      this.cargarProductos(0);
      return;
    }

    // Espera 350 ms sin teclear antes de consultar la API
    this.searchTimeout = setTimeout(() => {
      this.cargarProductos(0);
    }, 350);
  }

  onAbrirFiltros(): void {
    this.modalFiltrosAbierto.set(true);
  }

  onAplicarFiltros(filtros: FiltrosProductos): void {
    this.filtrosProductos.set(filtros);
    this.modalFiltrosAbierto.set(false);
    this.cargarProductos(0);
  }

  onSeleccionarCategoria(categoriaId: string | null): void
  {
    this.categoriaActivaId.set(categoriaId);
    this.cargarProductos(0);
  }

  onAgregarCategoria(): void {
    this.categoriaSeleccionada.set(null);
    this.modalCategoriaAbierto.set(true);
  }

  onEditarCategoria(categoria: Categoria): void {
    this.categoriaSeleccionada.set(categoria);
    this.modalCategoriaAbierto.set(true);
  }

  cerrarModalCategoria(): void {
    if (this.guardandoCategoria()) return;
    this.modalCategoriaAbierto.set(false);
    this.categoriaSeleccionada.set(null);
  }

  guardarCategoria(payload: CategoriaRequest): void {
    this.guardandoCategoria.set(true);
    const editando = this.categoriaSeleccionada();

    const peticion$ = editando
      ? this.categoriaService.actualizarCategoria(editando.id, payload)
      : this.categoriaService.crearCategoria(payload);

    peticion$.subscribe({
      next: () => {
        this.guardandoCategoria.set(false);
        this.modalCategoriaAbierto.set(false);
        this.categoriaSeleccionada.set(null);
        toast.success(editando ? 'Categoría actualizada' : 'Categoría creada');
      },
      error: () => {
        this.guardandoCategoria.set(false);
      },
    });
  }

  cargarProductos(page = 0): void {
    this.cargandoProductos.set(true);
    const f = this.filtrosProductos();
    const sortMap = {
      recientes: 'fechaCreacion,desc',
      precio_asc: 'precio,asc',
      precio_desc: 'precio,desc',
    };

    this.productoService
      .listarProductos({
        categoriaId: this.categoriaActivaId(),
        buscar: this.terminoBusqueda(),
        disponible: f.disponible,
        destacado: f.destacado,
        sort: sortMap[f.orden],
        page,
        size: 20,
      })
      .subscribe({
        next: () => this.cargandoProductos.set(false),
        error: () => this.cargandoProductos.set(false),
      });
  }

  onToggleDisponible(evento: { producto: Producto; valor: boolean }): void {
    console.log('Toggle disponible:', evento);
    this.productoService.cambiarDisponibilidad(evento.producto.id, evento.valor).subscribe();
  }

  onToggleDestacado(evento: { producto: Producto; valor: boolean }): void {
    this.productoService.cambiarDestacado(evento.producto.id, evento.valor).subscribe();
  }

  onCambiarPagina(pagina: number): void {
    this.cargarProductos(pagina);
  }

  onAbrirPerfil(): void {
    if (!this.tienda()) return;
    this.modalPerfilAbierto.set(true);
  }

  cerrarModalPerfil(): void {
    if (this.guardandoPerfil()) return;
    this.modalPerfilAbierto.set(false);
  }

  onGuardarPerfil({ datos, logoFile }: GuardarPerfilPayload): void {
    this.guardandoPerfil.set(true);

    this.tiendaService.actualizarPerfil(datos).subscribe({
      next: () => {
        if (!logoFile) {
          this.guardandoPerfil.set(false);
          this.modalPerfilAbierto.set(false);
          toast.success('Perfil actualizado');
          return;
        }

        this.tiendaService.actualizarLogo(logoFile).subscribe({
          next: () => {
            this.guardandoPerfil.set(false);
            this.modalPerfilAbierto.set(false);
            toast.success('Perfil y logo actualizados');
          },
          error: () => {
            this.guardandoPerfil.set(false);
            toast.error('Perfil guardado, pero no se pudo subir el logo');
          },
        });
      },
      error: () => {
        this.guardandoPerfil.set(false);
      },
    });
  }

  onCrearProducto(): void {
    this.productoSeleccionado.set(null);
    this.modalProductoAbierto.set(true);
  }

  onEditarProducto(producto: Producto): void {
    this.productoSeleccionado.set(producto);
    this.modalProductoAbierto.set(true);
  }

  cerrarModalProducto(): void {
    if (this.guardandoProducto()) return;
    this.modalProductoAbierto.set(false);
    this.productoSeleccionado.set(null);
  }

  onGuardarProducto({ datos, imagenesExistentes, nuevasImagenes }: GuardarProductoPayload): void {
    this.guardandoProducto.set(true);
    const editando = this.productoSeleccionado();

    const peticion$ = editando
      ? this.productoService.actualizarProducto(
          editando.id,
          imagenesExistentes,
          datos,
          nuevasImagenes,
        )
      : this.productoService.crearProducto(datos, nuevasImagenes);

    peticion$.subscribe({
      next: () => {
        this.guardandoProducto.set(false);
        this.modalProductoAbierto.set(false);
        this.productoSeleccionado.set(null);
        this.cargarProductos(0);
        toast.success(editando ? 'Producto actualizado' : 'Producto creado');
      },
      error: () => {
        this.guardandoProducto.set(false);
      },
    });
  }

  pedirEliminarProducto(producto: Producto): void {
    this.itemAEliminar.set({ tipo: 'producto', id: producto.id, nombre: producto.nombre });
  }

  pedirEliminarCategoria(categoria: Categoria): void {
    this.itemAEliminar.set({ tipo: 'categoria', id: categoria.id, nombre: categoria.nombre });
  }

  cerrarModalEliminar(): void {
    if (!this.eliminandoItem()) {
      this.itemAEliminar.set(null);
    }
  }

  confirmarEliminacion(): void {
    const target = this.itemAEliminar();
    if (!target) return;

    this.eliminandoItem.set(true);

    const request$ =
      target.tipo === 'producto'
        ? this.productoService.eliminarProducto(target.id)
        : this.categoriaService.eliminarCategoria(target.id);

    request$.subscribe({
      next: () => {
        this.eliminandoItem.set(false);
        this.itemAEliminar.set(null);
        if (target.tipo === 'producto') {
          this.cargarProductos(0);
        } else {
          this.categoriaService.listarCategorias().subscribe();
        }
      },
      error: () => {
        this.eliminandoItem.set(false);
      },
    });
  }
}
