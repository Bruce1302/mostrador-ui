import { Component, computed, effect, input, output, signal } from '@angular/core';
import { Producto, ProductoRequest } from '../../../../core/models/producto.model';
import { Categoria } from '../../../../core/models/categoria.model';
import { form, FormField, required, validate } from '@angular/forms/signals';
import { HlmButton } from '@spartan-ng/helm/button';
import { NgIcon } from '@ng-icons/core';
import { HlmInput } from '@spartan-ng/helm/input';

export interface GuardarProductoPayload
{
  datos: ProductoRequest;
  imagenesExistentes: string[];
  nuevasImagenes: File[];
}

interface ProductoFormModel {
  nombre: string;
  precio: string;
  categoriaId: string;
  descripcionCorta: string;
  tallas: string;
  colores: string;
  medidas: string;
  sabores: string;
  tamanos: string;
  material: string;
  detallesExtra: string;
}

const MAX_IMAGENES = 4;
const MAX_MB = 5;
const MAX_BYTES = MAX_MB * 1024 * 1024;

@Component({
  imports: [HlmButton, NgIcon, FormField, HlmInput],
  selector: 'app-producto-form-modal',
  styleUrl: './producto-form-modal.css',
  templateUrl: './producto-form-modal.html',
})
export class ProductoFormModal {
  readonly productoEditar = input<Producto | null>(null);
  readonly categorias = input<Categoria[]>([]);
  readonly guardando = input<boolean>(false);

  readonly cerrar = output<void>();
  readonly guardar = output<GuardarProductoPayload>();

  protected readonly _model = signal<ProductoFormModel>({
    nombre: '',
    precio: '',
    categoriaId: '',
    descripcionCorta: '',
    tallas: '',
    colores: '',
    medidas: '',
    material: '',
    sabores: '',
    tamanos: '',
    detallesExtra: '',
  });

  protected readonly mostrarDetalles = signal<boolean>(false);
  protected readonly errorImagenes = signal<string>('');

  // Imágenes ya guardadas en el backend (al editar)
  protected readonly imagenesExistentes = signal<string[]>([]);
  // Nuevas imágenes seleccionadas localmente
  protected readonly nuevosArchivos = signal<File[]>([]);
  protected readonly previewsNuevos = signal<string[]>([]);

  protected readonly totalImagenes = computed(
    () => this.imagenesExistentes().length + this.nuevosArchivos().length,
  );

  protected readonly puedeAgregarImagenes = computed(() => this.totalImagenes() < MAX_IMAGENES);

  protected readonly productoForm = form(this._model, (schemaPath) => {
    required(schemaPath.nombre, { message: 'El nombre del producto es obligatorio' });
    required(schemaPath.precio, { message: 'El precio es obligatorio' });
    validate(schemaPath.precio, ({ value }) => {
      const val = value();
      if (val !== '' && (Number.isNaN(Number(val)) || Number(val) < 0)) {
        return { kind: 'min', message: 'El precio no puede ser negativo' };
      }
      return null;
    });
  });

  protected readonly categoriaToString = (value: string): string => {
    if (!value) return 'Sin categoría';
    return this.categorias().find((cat) => cat.id === value)?.nombre ?? 'Sin categoría';
  };

  constructor() {
    effect(() => {
      const p = this.productoEditar();
      this._model.set({
        nombre: p?.nombre ?? '',
        precio: p?.precio !== undefined ? String(p.precio) : '',
        categoriaId: p?.categoriaId ?? '',
        descripcionCorta: p?.descripcionCorta ?? '',
        tallas: p?.tallas ?? '',
        colores: p?.colores ?? '',
        medidas: p?.medidas ?? '',
        sabores: p?.sabores ?? '',
        tamanos: p?.tamanos ?? '',
        material: p?.material ?? '',
        detallesExtra: p?.detallesExtra ?? '',
      });

      this.imagenesExistentes.set(p?.imagenes ? [...p.imagenes] : []);
      this.nuevosArchivos.set([]);
      this.previewsNuevos.set([]);
      this.errorImagenes.set('');

      // Si el producto editado ya tiene algún detalle extra, abrimos la sección automáticamente
      const tieneExtras = Boolean(
        p?.tallas ||
        p?.colores ||
        p?.sabores ||
        p?.medidas ||
        p?.tamanos ||
        p?.material ||
        p?.detallesExtra,
      );
      this.mostrarDetalles.set(tieneExtras);
    });
  }

  protected onImagenesSeleccionadas(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const files = Array.from(inputEl.files ?? []);
    if (!files.length) return;

    this.errorImagenes.set('');
    const disponibles = MAX_IMAGENES - this.totalImagenes();

    const errores: string[] = [];

    // Filtra primero los archivos que sí cumplen con el tamaño máximo
    const archivosValidos = files.filter((file) => {
      if (file.size > MAX_BYTES) {
        errores.push(`"${file.name}" supera el límite de ${MAX_MB} MB.`);
        return false;
      }
      return true;
    });

    if (archivosValidos.length > disponibles) {
      errores.push(`Solo puedes subir hasta ${MAX_IMAGENES} fotos por producto.`);
    }

    if (errores.length > 0) {
      this.errorImagenes.set(errores.join(' '));
    }

    const aAgregar = archivosValidos.slice(0, disponibles);
    if (aAgregar.length > 0) {
      const nuevasUrls = aAgregar.map((file) => URL.createObjectURL(file));
      this.nuevosArchivos.update((actual) => [...actual, ...aAgregar]);
      this.previewsNuevos.update((actual) => [...actual, ...nuevasUrls]);
    }

    // Permite volver a elegir el mismo archivo si el usuario lo borra
    inputEl.value = '';
  }

  protected quitarImagenExistente(index: number): void {
    this.imagenesExistentes.update((actual) => actual.filter((_, i) => i !== index));
    this.errorImagenes.set('');
  }

  protected quitarImagenNueva(index: number): void {
    this.nuevosArchivos.update((actual) => actual.filter((_, i) => i !== index));
    this.previewsNuevos.update((actual) => actual.filter((_, i) => i !== index));
    this.errorImagenes.set('');
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const m = this._model();
    const precioNumero = Number(m.precio);

    if (!m.nombre.trim() || !m.precio.trim() || Number.isNaN(precioNumero) || precioNumero < 0)
      return;

    if (this.totalImagenes() < 1) {
      this.errorImagenes.set('El producto debe tener al menos 1 imagen.');
      return;
    }

    if (this.guardando()) return;

    const editando = this.productoEditar();

    this.guardar.emit({
      datos: {
        nombre: m.nombre.trim(),
        precio: precioNumero,
        categoriaId: m.categoriaId || null,
        descripcionCorta: m.descripcionCorta.trim() || null,
        tallas: m.tallas.trim() || null,
        colores: m.colores.trim() || null,
        medidas: m.medidas.trim() || null,
        material: m.material.trim() || null,
        detallesExtra: m.detallesExtra.trim() || null,
        disponible: editando?.disponible ?? true,
        destacado: editando?.destacado ?? false,
      },
      imagenesExistentes: this.imagenesExistentes(),
      nuevasImagenes: this.nuevosArchivos(),
    });
  }
}
