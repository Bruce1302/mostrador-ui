import { Component, effect, input, output, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { Tienda, TiendaPerfilRequest } from '../../../../core/models/tienda.model';
import { HlmInput } from '@spartan-ng/helm/input';
import { NgIcon } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';

export interface GuardarPerfilPayload
{
  datos: TiendaPerfilRequest;
  logoFile: File | null;
}

interface TiendaPerfilFormModel
{
  nombre: string;
  slug: string;
  whatsapp: string;
  horario: string;
  direccion: string;
  colorPrimario: string;
  colorSecundario: string;
}

@Component({
  imports: [HlmInput, FormField, NgIcon, HlmButton],
  selector: 'app-tienda-perfil-modal',
  styleUrl: './tienda-perfil-modal.css',
  templateUrl: './tienda-perfil-modal.html',
})
export class TiendaPerfilModal {
  readonly tienda = input.required<Tienda>();
  readonly guardando = input<boolean>(false);

  readonly cerrar = output<void>();
  readonly guardar = output<GuardarPerfilPayload>();

  protected readonly _model = signal<TiendaPerfilFormModel>({
    nombre: '',
    slug: '',
    whatsapp: '',
    horario: '',
    direccion: '',
    colorPrimario: '#0F172A',
    colorSecundario: '#F59E0B',
  });

  protected readonly logoFile = signal<File | null>(null);
  protected readonly logoPreview = signal<string | null>(null);

  protected readonly perfilForm = form(this._model, (schemaPath) => {
    required(schemaPath.nombre, { message: 'El nombre de la tienda es obligatorio' });
    required(schemaPath.slug, { message: 'El enlace (slug) es obligatorio' });
    required(schemaPath.whatsapp, { message: 'El número de WhatsApp es obligatorio' });
  });

  constructor() {
    effect(() => {
      const t = this.tienda();
      this._model.set({
        nombre: t.nombre ?? '',
        slug: t.slug ?? '',
        whatsapp: t.whatsapp ?? '',
        horario: t.horario ?? '',
        direccion: t.direccion ?? '',
        colorPrimario: t.colorPrimario || '#0F172A',
        colorSecundario: t.colorSecundario || '#F59E0B',
      });
      this.logoFile.set(null);
      this.logoPreview.set(t.logoUrl ?? null);
    });
  }

  protected onLogoSeleccionado(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const archivo = inputEl.files?.[0];
    if (!archivo) return;

    this.logoFile.set(archivo);
    this.logoPreview.set(URL.createObjectURL(archivo));
  }

  protected onColorChange(campo: 'colorPrimario' | 'colorSecundario', valor: string): void {
    this._model.update((actual) => ({ ...actual, [campo]: valor.toUpperCase() }));
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const m = this._model();

    if (!m.nombre.trim() || !m.slug.trim() || !m.whatsapp.trim() || this.guardando()) {
      return;
    }

    this.guardar.emit({
      datos: {
        nombre: m.nombre.trim(),
        slug: m.slug.trim().toLowerCase(),
        estado: 'ACTIVA', // siempre activa por ahora
        whatsapp: m.whatsapp.trim(),
        horario: m.horario.trim() || null,
        direccion: m.direccion.trim() || null,
        colorPrimario: m.colorPrimario.trim() || '#0F172A',
        colorSecundario: m.colorSecundario.trim() || '#F59E0B',
      },
      logoFile: this.logoFile(),
    });
  }
}
