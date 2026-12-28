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

  private readonly mapaColores: Record<string, string> = {
    negro: '#111827',
    blanco: '#ffffff',
    gris: '#6b7280',
    plomo: '#6b7280',
    plata: '#cbd5e1',
    rojo: '#dc2626',
    guinda: '#7f1d1d',
    vino: '#7f1d1d',
    azul: '#2563eb',
    'azul marino': '#1e3a8a',
    celeste: '#38bdf8',
    verde: '#16a34a',
    'verde militar': '#4d7c0f',
    amarillo: '#facc15',
    mostaza: '#d97706',
    naranja: '#f97316',
    rosado: '#f472b6',
    rosa: '#f472b6',
    fucsia: '#db2777',
    morado: '#7c3aed',
    lila: '#a78bfa',
    marron: '#78350f',
    cafe: '#78350f',
    beige: '#d6c7a9',
    crema: '#fef3c7',
    dorado: '#ca8a04',
    turquesa: '#14b8a6',
  };

  protected obtenerHexColor(nombre: string): string | null {
    const normalizado = nombre
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, ''); // quita tildes: "Marrón" -> "marron"

    return this.mapaColores[normalizado] ?? null;
  }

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

  protected dividirOpciones(valor?: string | null): string[] {
    if (!valor?.trim()) return [];
    return valor
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
}
