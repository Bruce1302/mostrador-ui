import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { TiendaService } from '../../../../core/services/tienda-service';
import { AuthService } from '../../../../core/services/auth-service';
import { toast } from '@spartan-ng/brain/sonner';
import { BuscadorToolbar } from '../../components/buscador-toolbar/buscador-toolbar';
import { CategoriaService } from '../../../../core/services/categoria-service';
import { Categoria } from '../../../../core/models/categoria.model';
import { CategoriasPanel } from '../../components/categorias-panel/categorias-panel';
import { OpcionesBar } from '../../components/opciones-bar/opciones-bar';

@Component({
  imports: [RouterOutlet, HlmButton, BuscadorToolbar, CategoriasPanel, OpcionesBar],
  selector: 'app-dashboard-layout',
  styleUrl: './dashboard-layout.css',
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly tiendaService = inject(TiendaService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly router = inject(Router);

  readonly categorias = this.categoriaService.categorias;
  readonly categoriaActivaId = signal<string | null>(null);

  readonly tienda = this.tiendaService.tienda;

  ngOnInit(): void {
    this.tiendaService.obtenerMiTienda().subscribe();
    this.categoriaService.listarCategorias().subscribe();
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
    console.log('Buscando:', termino);
  }

  onAbrirFiltros(): void {
    console.log('Abrir modal de filtros');
  }
  onSeleccionarCategoria(id: string | null): void {
    this.categoriaActivaId.set(id);
    console.log('Categoría seleccionada:', id);
  }

  onAgregarCategoria(): void {
    console.log('Abrir modal crear categoría');
  }

  onEditarCategoria(categoria: Categoria): void {
    console.log('Abrir modal editar categoría:', categoria);
  }

  onEliminarCategoria(categoria: Categoria): void {
    console.log('Eliminar categoría:', categoria);
  }

  onCrearProducto(): void {
    console.log('Abrir modal crear producto');
  }

  onAbrirPerfil(): void {
    console.log('Abrir modal perfil / configuración de tienda');
  }
}
