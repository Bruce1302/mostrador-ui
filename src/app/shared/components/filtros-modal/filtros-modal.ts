import { Component, effect, input, output, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';

export type OrdenProducto = 'recientes' | 'precio_asc' | 'precio_desc';

export interface FiltrosProductos
{
  disponible: boolean | null; // null = todos, true = disponibles, false = agotados
  destacado: boolean | null; // null = todos, true = solo destacados
  orden: OrdenProducto;
}

@Component({
  imports: [NgIcon, HlmButton],
  selector: 'app-filtros-modal',
  styleUrl: './filtros-modal.css',
  templateUrl: './filtros-modal.html',
})
export class FiltrosModal {
  readonly filtrosActuales = input.required<FiltrosProductos>();

  readonly cerrar = output<void>();
  readonly aplicar = output<FiltrosProductos>();

  protected readonly disponible = signal<boolean | null>(null);
  protected readonly destacado = signal<boolean | null>(null);
  protected readonly orden = signal<OrdenProducto>('recientes');
  readonly modo = input<'dashboard' | 'vitrina'>('dashboard');

  constructor() {
    // Carga los filtros activos cada vez que se abre el modal
    effect(() => {
      const actual = this.filtrosActuales();
      this.disponible.set(actual.disponible);
      this.destacado.set(actual.destacado);
      this.orden.set(actual.orden);
    });
  }

  protected limpiar(): void {
    this.disponible.set(null);
    this.destacado.set(null);
    this.orden.set('recientes');
  }

  protected onAplicar(): void {
    this.aplicar.emit({
      disponible: this.disponible(),
      destacado: this.destacado(),
      orden: this.orden(),
    });
  }
}
