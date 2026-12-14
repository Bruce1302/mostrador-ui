export interface Producto
{
  id: string;
  tiendaId: string;
  categoriaId: string | null;
  categoriaNombre: string | null;
  nombre: string;
  precio: number;
  descripcionCorta: string | null;
  tallas: string | null;
  colores: string | null;
  sabores: string | null;
  medidas: string | null;
  tamanos: string | null;
  material: string | null;
  detallesExtra: string | null;
  disponible: boolean;
  destacado: boolean;
  imagenes: string[];
}

export interface ProductoRequest
{
  categoriaId?: string | null;
  nombre: string;
  precio: number;
  descripcionCorta?: string | null;
  tallas?: string | null;
  colores?: string | null;
  sabores?: string | null;
  medidas?: string | null;
  tamanos?: string | null;
  material?: string | null;
  detallesExtra?: string | null;
  disponible?: boolean;
  destacado?: boolean;
  imagenes?: string[];
}
