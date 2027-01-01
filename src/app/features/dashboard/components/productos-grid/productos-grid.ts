import { Component, computed, input, output } from '@angular/core';
import { Producto } from '../../../../core/models/producto.model';
import { PageMetadata, PageResponse } from '../../../../core/models/page.model';
import { HlmPagination, HlmPaginationContent, HlmPaginationEllipsis, HlmPaginationItem, HlmPaginationLink, HlmPaginationNext, HlmPaginationPrevious } from '@spartan-ng/helm/pagination';
import { NgIcon } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSwitch } from '@spartan-ng/helm/switch';
import { CurrencyPipe } from '@angular/common';
import { HlmLabel } from '@spartan-ng/helm/label';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  imports: [
    HlmPagination,
    HlmPaginationContent,
    HlmPaginationItem,
    HlmPaginationPrevious,
    HlmPaginationEllipsis,
    HlmPaginationLink,
    HlmPaginationNext,
    NgIcon,
    HlmButton,
    HlmSwitch,
    HlmLabel,
  ],
  selector: 'app-productos-grid',
  styleUrl: './productos-grid.css',
  templateUrl: './productos-grid.html',
})
export class ProductosGrid {
  readonly productos = input<Producto[]>([]);
  readonly paginacion = input<PageMetadata | null>(null);
  readonly cargando = input<boolean>(false);

  readonly toggleDisponible = output<{ producto: Producto; valor: boolean }>();
  readonly toggleDestacado = output<{ producto: Producto; valor: boolean }>();
  readonly editarProducto = output<Producto>();
  readonly eliminarProducto = output<Producto>();
  readonly cambiarPagina = output<number>();
  readonly verDetalle = output<Producto>();

  readonly slugTienda = input.required<string>();

  readonly paginas = computed<(number | 'ellipsis')[]>(() => {
    const info = this.paginacion();
    if (!info || info.totalPages <= 1) return [];

    const total = info.totalPages;
    const actual = info.number;

    if (total <= 5) return Array.from({ length: total }, (_, i) => i);

    const items: (number | 'ellipsis')[] = [0];

    if (actual > 2) items.push('ellipsis');

    const inicio = Math.max(1, actual - 1);
    const fin = Math.min(total - 2, actual + 1);

    for (let i = inicio; i <= fin; i++) items.push(i);

    if (actual < total - 3) items.push('ellipsis');

    items.push(total - 1);
    return items;
  });

  irAPagina(pagina: number, evento?: Event): void {
    evento?.preventDefault();
    const info = this.paginacion();

    if (!info || pagina < 0 || pagina >= info.totalPages || pagina === info.number) return;

    this.cambiarPagina.emit(pagina);
  }

  copiarLinkProducto(evento: Event, producto: Producto): void {
    evento.stopPropagation(); // para no abrir el modal de detalle por accidente
    const url = `${window.location.origin}/${this.slugTienda()}/producto/${producto.id}`;

    navigator.clipboard.writeText(url).then(() => {
      toast.success('Enlace del producto copiado');
    });
  }
}
