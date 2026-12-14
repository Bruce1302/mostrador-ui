export type EstadoTienda = 'ACTIVA' | 'PAUSADA' | 'SUSPENDIDA';

export interface Tienda
{
  id: string;
  codigoTienda: string;
  nombre: string;
  slug: string;
  estado: EstadoTienda;
  whatsapp: string;
  horario: string | null;
  direccion: string | null;
  logoUrl: string | null;
  colorPrimario: string | null;
  colorSecundario: string | null;
}

export type TiendaPublica = Omit<Tienda, 'codigoTienda'>;

export interface TiendaPerfilRequest
{
  nombre: string;
  slug: string;
  estado?: EstadoTienda;
  whatsapp: string;
  horario?: string | null;
  direccion?: string | null;
  colorPrimario?: string | null;
  colorSecundario?: string | null;
}
