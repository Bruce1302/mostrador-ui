import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { TiendaService } from '../../../../core/services/tienda-service';
import { AuthService } from '../../../../core/services/auth-service';
import { toast } from '@spartan-ng/brain/sonner';
import { BuscadorToolbar } from '../../components/buscador-toolbar/buscador-toolbar';

@Component({
  imports: [RouterOutlet, HlmButton, BuscadorToolbar],
  selector: 'app-dashboard-layout',
  styleUrl: './dashboard-layout.css',
  templateUrl: './dashboard-layout.html',
})
export class DashboardLayout implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly tiendaService = inject(TiendaService);
  private readonly router = inject(Router);

  readonly tienda = this.tiendaService.tienda;

  ngOnInit(): void {
    this.tiendaService.obtenerMiTienda().subscribe();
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
}
