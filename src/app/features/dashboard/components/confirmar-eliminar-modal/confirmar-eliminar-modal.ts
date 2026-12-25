import { Component, input, output } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { NgIcon } from '@ng-icons/core';

@Component({
  imports: [HlmButton, NgIcon],
  selector: 'app-confirmar-eliminar-modal',
  styleUrl: './confirmar-eliminar-modal.css',
  templateUrl: './confirmar-eliminar-modal.html',
})
export class ConfirmarEliminarModal {
  readonly titulo = input<string>('¿Eliminar elemento?');
  readonly mensaje = input<string>('Esta acción no se puede deshacer.');
  readonly nombreElemento = input<string>('');
  readonly textoConfirmar = input<string>('Eliminar');
  readonly eliminando = input<boolean>(false);

  readonly confirmar = output<void>();
  readonly cerrar = output<void>();

  onBackdropClick(): void
  {
    if (!this.eliminando()) {
      this.cerrar.emit();
    }
  }
}
