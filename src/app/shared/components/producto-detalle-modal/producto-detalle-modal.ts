import { Component, computed, effect, input, output, signal } from '@angular/core';
import { Producto } from '../../../core/models/producto.model';
import { HlmButton } from '@spartan-ng/helm/button';
import { NgIcon } from '@ng-icons/core';
import { CurrencyPipe } from '@angular/common';

@Component({
  imports: [HlmButton, NgIcon, CurrencyPipe],
  selector: 'app-producto-detalle-modal',
  styleUrl: './producto-detalle-modal.css',
  templateUrl: './producto-detalle-modal.html',
})
export class ProductoDetalleModal {
  readonly producto = input.required<Producto>();
  readonly modo = input<'dashboard' | 'vitrina'>('dashboard');
  readonly whatsapp = input<string | null>(null);

  readonly cerrar = output<void>();

  readonly indiceActual = signal<number>(0);

  readonly imagenes = computed(() => this.producto().imagenes ?? []);
  readonly totalImagenes = computed(() => this.imagenes().length);
  readonly imagenActiva = computed(() => this.imagenes()[this.indiceActual()] ?? null);

  readonly urlWhatsapp = computed(() => {
    const numero = this.whatsapp()?.replace(/\D/g, '');
    if (!numero) return null;

    const p = this.producto();
    const lineas = [
      `Hola, me interesa el producto: *${p.nombre}*`,
      `Precio: S/ ${Number(p.precio).toFixed(2)}`,
    ];

    if (p.tallas?.trim()) lineas.push(`Tallas: ${p.tallas.trim()}`);
    if (p.colores?.trim()) lineas.push(`Colores: ${p.colores.trim()}`);
    if (p.tamanos?.trim()) lineas.push(`Tamaños: ${p.tamanos.trim()}`);

    const texto = encodeURIComponent(lineas.join('\n'));
    return `https://wa.me/${numero}?text=${texto}`;
  });

  constructor() {
    effect(() => {
      // Reinicia el carrusel al cambiar de producto
      this.producto().id;
      this.indiceActual.set(0);
    });
  }

  anteriorImagen(): void {
    const total = this.totalImagenes();
    if (total <= 1) return;
    this.indiceActual.update((i) => (i - 1 + total) % total);
  }

  siguienteImagen(): void {
    const total = this.totalImagenes();
    if (total <= 1) return;
    this.indiceActual.update((i) => (i + 1) % total);
  }

  irAImagen(index: number): void {
    this.indiceActual.set(index);
  }

  protected dividirOpciones(valor?: string | null): string[]
  {
    if (!valor?.trim()) return [];
    return valor
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
}
