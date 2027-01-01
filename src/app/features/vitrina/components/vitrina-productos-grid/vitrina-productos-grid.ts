import { Component, input, output } from '@angular/core';
import { Producto } from '../../../../core/models/producto.model';
import { PageResponse } from '../../../../core/models/page.model';
import { NgIcon } from '@ng-icons/core';
import { CurrencyPipe } from '@angular/common';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  imports: [NgIcon, CurrencyPipe],
  selector: 'app-vitrina-productos-grid',
  styleUrl: './vitrina-productos-grid.css',
  templateUrl: './vitrina-productos-grid.html',
})
export class VitrinaProductosGrid {
  readonly productos = input<Producto[]>([]);
  readonly paginacion = input<PageResponse<Producto>['page'] | null>(null);
  readonly cargando = input<boolean>(false);
  readonly whatsapp = input<string | null>(null);
  readonly nombreTienda = input<string>('');

  readonly verDetalle = output<Producto>();
  readonly cambiarPagina = output<number>();
  readonly slugTienda = input.required<string>();

  obtenerWhatsappUrl(producto: Producto): string | null {
    const numero = this.whatsapp()?.replace(/\D/g, '');
    if (!numero) return null;

    const tienda = this.nombreTienda() ? ` de ${this.nombreTienda()}` : '';
    const accion = producto.disponible
      ? `quiero comprar *${producto.nombre}*`
      : `quisiera consultar si volverá a estar disponible *${producto.nombre}*`;
    const mensaje = encodeURIComponent(
      `Hola${tienda}, ${accion} (S/ ${producto.precio.toFixed(2)}).`,
    );
    return `https://wa.me/${numero}?text=${mensaje}`;
  }

  onPaginaAnterior(): void {
    const info = this.paginacion();
    if (!info || info.number <= 0) return;
    this.cambiarPagina.emit(info.number - 1);
  }

  onPaginaSiguiente(): void {
    const info = this.paginacion();
    if (!info || info.number >= info.totalPages - 1) return;
    this.cambiarPagina.emit(info.number + 1);
  }

  copiarLinkProducto(evento: Event, producto: Producto): void {
    evento.stopPropagation(); // para no abrir el modal de detalle por accidente
    const url = `${window.location.origin}/${this.slugTienda()}/producto/${producto.id}`;

    navigator.clipboard.writeText(url).then(() => {
      toast.success('Enlace del producto copiado');
    });
  }
}
