import { Component, input, output } from '@angular/core';
import { Categoria } from '../../../core/models/categoria.model';
import { NgIcon } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';

@Component({
  imports: [NgIcon, HlmButton],
  selector: 'app-categorias-panel',
  styleUrl: './categorias-panel.css',
  templateUrl: './categorias-panel.html',
})
export class CategoriasPanel {
  readonly categorias = input<Categoria[]>([]);
  readonly categoriaActivaId = input<string | null>(null);

  readonly seleccionarCategoria = output<string | null>();
  readonly agregarCategoria = output<void>();
  readonly editarCategoria = output<Categoria>();
  readonly eliminarCategoria = output<Categoria>();
  readonly modo = input<'dashboard' | 'vitrina'>('dashboard');

  onEditar(evento: Event, categoria: Categoria): void {
    evento.stopPropagation();
    this.editarCategoria.emit(categoria);
  }

  onEliminar(evento: Event, categoria: Categoria): void {
    evento.stopPropagation();
    this.eliminarCategoria.emit(categoria);
  }
}
