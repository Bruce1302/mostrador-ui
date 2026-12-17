import { Component, input, output, signal } from '@angular/core';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmButton } from '@spartan-ng/helm/button';
import { NgIcon } from '@ng-icons/core';

@Component({
  imports: [HlmInput, HlmButton, NgIcon],
  selector: 'app-buscador-toolbar',
  styleUrl: './buscador-toolbar.css',
  templateUrl: './buscador-toolbar.html',
})
export class BuscadorToolbar {
  /** Cantidad de filtros activos (para mostrar un pequeño indicador en el botón) */
  readonly filtrosActivos = input<number>(0);

  /** Eventos hacia dashboard-layout */
  readonly buscarChange = output<string>();
  readonly abrirFiltros = output<void>();

  readonly termino = signal<string>('');

  onInput(evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value;
    this.termino.set(valor);
    this.buscarChange.emit(valor);
  }

  limpiarBusqueda(): void {
    this.termino.set('');
    this.buscarChange.emit('');
  }
}
