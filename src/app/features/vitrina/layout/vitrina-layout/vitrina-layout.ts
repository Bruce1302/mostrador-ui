import { Component, computed, DestroyRef, effect, inject, input, signal } from '@angular/core';
import { VitrinaService } from '../../../../core/services/vitrina-service';
import { Router } from '@angular/router';
import { Producto } from '../../../../core/models/producto.model';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Categoria } from '../../../../core/models/categoria.model';
import { ProductoDetalleModal } from '../../../../shared/components/producto-detalle-modal/producto-detalle-modal';
import { CategoriasPanel } from '../../../../shared/components/categorias-panel/categorias-panel';
import { BuscadorToolbar } from '../../../../shared/components/buscador-toolbar/buscador-toolbar';
import { NgIcon } from '@ng-icons/core';
import { DestacadosCarousel } from '../../components/destacados-carousel/destacados-carousel';
import { FiltrosModal, FiltrosProductos } from '../../../../shared/components/filtros-modal/filtros-modal';
import { VitrinaProductosGrid } from '../../components/vitrina-productos-grid/vitrina-productos-grid';

@Component({
  imports: [
    ProductoDetalleModal,
    CategoriasPanel,
    BuscadorToolbar,
    NgIcon,
    DestacadosCarousel,
    FiltrosModal,
    VitrinaProductosGrid,
  ],
  selector: 'app-vitrina-layout',
  styleUrl: './vitrina-layout.css',
  templateUrl: './vitrina-layout.html',
})
export class VitrinaLayout {
  private readonly vitrinaService = inject(VitrinaService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Parámetros de ruta (vía withComponentInputBinding) */
  readonly slug = input.required<string>();
  readonly id = input<string>();

  /** Estado expuesto desde VitrinaService */
  readonly tienda = this.vitrinaService.tienda;
  readonly categorias = this.vitrinaService.categorias;
  readonly productos = this.vitrinaService.productos;
  readonly paginacion = this.vitrinaService.paginacion;
  readonly cargandoTienda = signal<boolean>(true);
  readonly cargandoProductos = signal<boolean>(false);
  readonly tiendaNoEncontrada = signal<boolean>(false);

  readonly categoriaActivaId = signal<string | null>(null);
  readonly terminoBusqueda = signal<string>('');
  readonly soloDisponibles = signal<boolean>(false);
  readonly mostrarFiltros = signal<boolean>(false);
  readonly paginaActual = signal<number>(0);

  readonly destacados = signal<Producto[]>([]);

  readonly productoSeleccionado = signal<Producto | null>(null);

  readonly filtrosActivos = computed(() => (this.soloDisponibles() ? 1 : 0));

  readonly mostrarCarruselDestacados = computed(
    () =>
      !this.categoriaActivaId() && !this.terminoBusqueda().trim() && this.destacados().length > 0,
  );

  readonly whatsappUrl = computed(() => {
    const t = this.tienda();
    if (!t?.whatsapp) return null;
    const numero = t.whatsapp.replace(/\D/g, '');
    const texto = encodeURIComponent(`Hola ${t.nombre}, vi su vitrina virtual y quiero consultar.`);
    return `https://wa.me/${numero}?text=${texto}`;
  });

  readonly inicialTienda = computed(() => {
    const nombre = this.tienda()?.nombre?.trim();
    return nombre ? nombre.charAt(0).toUpperCase() : 'T';
  });

  private readonly buscar$ = new Subject<string>();
  private slugCargado = '';

  readonly ordenActual = signal<FiltrosProductos['orden']>('recientes');

  readonly filtrosModal = computed<FiltrosProductos>(() => ({
    disponible: this.soloDisponibles() ? true : null,
    destacado: null,
    orden: this.ordenActual(),
  }));

  constructor() {
    this.buscar$
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((termino) => {
        this.terminoBusqueda.set(termino);
        this.paginaActual.set(0);
        this.cargarProductos(false);
      });

    effect(() => {
      const slugActual = this.slug();
      if (slugActual && slugActual !== this.slugCargado) {
        this.slugCargado = slugActual;
        this.inicializarVitrina(slugActual);
      }
    });

    effect(() => {
      const productoId = this.id();
      const slugActual = this.slug();
      if (productoId && slugActual && this.tienda()?.estado === 'ACTIVA') {
        this.abrirProductoPorId(slugActual, productoId);
      }
    });
  }

  private inicializarVitrina(slug: string): void {
    this.cargandoTienda.set(true);
    this.tiendaNoEncontrada.set(false);
    this.categoriaActivaId.set(null);
    this.terminoBusqueda.set('');
    this.soloDisponibles.set(false);
    this.paginaActual.set(0);
    this.destacados.set([]);
    this.vitrinaService.limpiarEstado();

    this.vitrinaService
      .obtenerTienda(slug)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tienda) => {
          this.cargandoTienda.set(false);
          if (tienda.estado === 'ACTIVA') {
            this.cargarCategorias(slug);
            this.cargarProductos(true);
            const idRuta = this.id();
            if (idRuta) {
              this.abrirProductoPorId(slug, idRuta);
            }
          }
        },
        error: () => {
          this.cargandoTienda.set(false);
          this.tiendaNoEncontrada.set(true);
        },
      });
  }

  private cargarCategorias(slug: string): void {
    this.vitrinaService
      .listarCategorias(slug)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  cargarProductos(esCargaInicial = false): void {
    const slug = this.slug();
    if (!slug) return;

    const sortMap = {
      recientes: 'fechaCreacion,desc',
      precio_asc: 'precio,asc',
      precio_desc: 'precio,desc',
    };

    this.cargandoProductos.set(true);
    this.vitrinaService
      .listarProductos(slug, {
        categoriaId: this.categoriaActivaId(),
        buscar: this.terminoBusqueda(),
        soloDisponibles: this.soloDisponibles(),
        sort: sortMap[this.ordenActual()],
        page: this.paginaActual(),
        size: 20,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resp) => {
          this.cargandoProductos.set(false);
          if (esCargaInicial) {
            const topDestacados = resp.content.filter((p) => p.destacado).slice(0, 10);
            this.destacados.set(topDestacados);
          }
        },
        error: () => {
          this.cargandoProductos.set(false);
        },
      });
  }

  onBuscar(termino: string): void {
    this.buscar$.next(termino);
  }

  onSeleccionarCategoria(categoriaId: string | null): void {
    this.categoriaActivaId.set(categoriaId);
    this.paginaActual.set(0);
    this.cargarProductos(false);
  }

  onToggleFiltros(): void {
    this.mostrarFiltros.set(true);
  }

  onAplicarFiltros(filtros: FiltrosProductos): void {
    this.soloDisponibles.set(filtros.disponible === true);
    this.ordenActual.set(filtros.orden);
    this.mostrarFiltros.set(false);
    this.paginaActual.set(0);
    this.cargarProductos(false);
  }

  onToggleSoloDisponibles(): void {
    this.soloDisponibles.update((v) => !v);
    this.paginaActual.set(0);
    this.cargarProductos(false);
  }

  onAbrirDetalle(producto: Producto): void {
    this.productoSeleccionado.set(producto);
  }

  onCerrarDetalle(): void {
    this.productoSeleccionado.set(null);
    if (this.id()) {
      this.router.navigate(['/', this.slug()], { replaceUrl: true });
    }
  }

  private abrirProductoPorId(slug: string, productoId: string): void {
    this.vitrinaService
      .obtenerProducto(slug, productoId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (producto) => this.productoSeleccionado.set(producto),
        error: () => this.productoSeleccionado.set(null),
      });
  }

  onCambiarPagina(pagina: number): void {
    this.paginaActual.set(pagina);
    this.cargarProductos(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  nombreCategoria(cat: Categoria): string {
    return cat.nombre;
  }
}
