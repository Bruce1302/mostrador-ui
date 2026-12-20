import { Component, effect, input, output, signal } from '@angular/core';
import { Categoria, CategoriaRequest } from '../../../../core/models/categoria.model';
import { form, FormField, required } from '@angular/forms/signals';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { NgIcon } from '@ng-icons/core';

@Component({
  imports: [HlmButton, HlmInput, NgIcon, FormField],
  selector: 'app-categoria-form-modal',
  styleUrl: './categoria-form-modal.css',
  templateUrl: './categoria-form-modal.html',
})
export class CategoriaFormModal {
  // Si viene con datos, el modal entra en modo "Editar"; si es null, en "Nueva"
  readonly categoriaEditar = input<Categoria | null>(null);
  readonly guardando = input<boolean>(false);

  readonly cerrar = output<void>();
  readonly guardar = output<CategoriaRequest>();

  protected readonly _model = signal<{ nombre: string }>({ nombre: '' });

  protected readonly categoriaForm = form(this._model, (schemaPath) => {
    required(schemaPath.nombre, { message: 'El nombre de la categoría es obligatorio' });
  });

  constructor() {
    // Sincroniza el formulario cada vez que cambia la categoría a editar
    effect(() => {
      const cat = this.categoriaEditar();
      this._model.set({ nombre: cat ? cat.nombre : '' });
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const nombreLimpio = this._model().nombre.trim();

    if (!nombreLimpio || this.guardando()) {
      return;
    }

    this.guardar.emit({ nombre: nombreLimpio });
  }
}
