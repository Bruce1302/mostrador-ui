import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { Producto } from '../../../../core/models/producto.model';
import { CurrencyPipe } from '@angular/common';
import { NgIcon } from '@ng-icons/core';

interface TemaDestacado
{
  acento: string;
  fondoSuave: string;
  badgeBg: string;
}

const PALETA_DESTACADOS: TemaDestacado[] = [
  { acento: '#334155', fondoSuave: '#cbd5e1', badgeBg: '#f1f5f9' }, // Pizarra
  { acento: '#6366f1', fondoSuave: '#c7d2fe', badgeBg: '#eef2ff' }, // Índigo
  { acento: '#10b981', fondoSuave: '#a7f3d0', badgeBg: '#ecfdf5' }, // Esmeralda
  { acento: '#f59e0b', fondoSuave: '#fde68a', badgeBg: '#fffbeb' }, // Ámbar
  { acento: '#7c3aed', fondoSuave: '#ddd6fe', badgeBg: '#f5f3ff' }, // Violeta
  { acento: '#059669', fondoSuave: '#bbf7d0', badgeBg: '#ecfdf5' }, // Menta
];

@Component({
  imports: [CurrencyPipe, NgIcon],
  selector: 'app-destacados-carousel',
  styleUrl: './destacados-carousel.css',
  templateUrl: './destacados-carousel.html',
})
export class DestacadosCarousel {
  readonly productos = input.required<Producto[]>();
  readonly whatsapp = input<string | null>(null);
  readonly nombreTienda = input<string>('');

  readonly verDetalle = output<Producto>();

  private readonly trackRef = viewChild<ElementRef<HTMLDivElement>>('track');

  obtenerTema(index: number): TemaDestacado {
    return PALETA_DESTACADOS[index % PALETA_DESTACADOS.length];
  }

  obtenerWhatsappUrl(producto: Producto): string | null {
    const numeroLimpio = this.whatsapp()?.replace(/\D/g, '');
    if (!numeroLimpio) return null;

    const tienda = this.nombreTienda() ? ` de ${this.nombreTienda()}` : '';
    const mensaje = encodeURIComponent(
      `Hola${tienda}, me interesa el producto destacado *${producto.nombre}* (S/ ${producto.precio.toFixed(2)}). ¿Está disponible?`,
    );
    return `https://wa.me/${numeroLimpio}?text=${mensaje}`;
  }

  desplazar(direccion: -1 | 1): void {
    const track = this.trackRef()?.nativeElement;
    if (!track) return;

    const paso = Math.max(track.clientWidth * 0.52, 300);
    track.scrollBy({ left: paso * direccion, behavior: 'smooth' });
  }
}
