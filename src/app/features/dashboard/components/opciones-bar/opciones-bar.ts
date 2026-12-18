import { Component, output } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

@Component({
  imports: [NgIcon],
  selector: 'app-opciones-bar',
  styleUrl: './opciones-bar.css',
  templateUrl: './opciones-bar.html',
})
export class OpcionesBar {
  readonly crearProducto = output<void>();
  readonly copiarLink = output<void>();
  readonly verVitrina = output<void>();
  readonly abrirPerfil = output<void>();
  readonly cerrarSesion = output<void>();
}
