import { DOCUMENT, inject, Service, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { TiendaPublica } from '../models/tienda.model';
import { Categoria } from '../models/categoria.model';
import { Producto } from '../models/producto.model';
import { PageResponse } from '../models/page.model';
import { Observable, tap } from 'rxjs';

export interface FiltrosVitrinaParams {
  categoriaId?: string | null;
  buscar?: string;
  soloDisponibles?: boolean;
  sort?: string;
  page?: number;
  size?: number;
}

@Service()
export class VitrinaService {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private readonly apiUrl = `${environment.apiUrl}/public/tiendas`;

  private readonly _tienda = signal<TiendaPublica | null>(null);
  private readonly _categorias = signal<Categoria[]>([]);
  private readonly _productos = signal<Producto[]>([]);
  private readonly _paginacion = signal<PageResponse<Producto>['page'] | null>(null);

  readonly tienda = this._tienda.asReadonly();
  readonly categorias = this._categorias.asReadonly();
  readonly productos = this._productos.asReadonly();
  readonly paginacion = this._paginacion.asReadonly();

  obtenerTienda(slug: string): Observable<TiendaPublica> {
    return this.http
      .get<TiendaPublica>(`${this.apiUrl}/${slug}`)
      .pipe(tap((tienda) => this.actualizarTiendaYTema(tienda)));
  }

  listarCategorias(slug: string): Observable<Categoria[]> {
    return this.http
      .get<Categoria[]>(`${this.apiUrl}/${slug}/categorias`)
      .pipe(tap((categorias) => this._categorias.set(categorias)));
  }

  listarProductos(
    slug: string,
    filtros: FiltrosVitrinaParams = {},
  ): Observable<PageResponse<Producto>> {
    let params = new HttpParams()
      .set('soloDisponibles', String(filtros.soloDisponibles ?? false))
      .set('page', String(filtros.page ?? 0))
      .set('size', String(filtros.size ?? 20));

    if (filtros.categoriaId)
      params = params.set('categoriaId', filtros.categoriaId);

    if (filtros.buscar?.trim())
      params = params.set('buscar', filtros.buscar.trim());

    if (filtros.sort)
      params = params.set('sort', filtros.sort);

    return this.http
      .get<PageResponse<Producto>>(`${this.apiUrl}/${slug}/productos`, { params })
      .pipe(
        tap((resp) => {
          this._productos.set(resp.content);
          this._paginacion.set(resp.page);
        }),
      );
  }

  obtenerProducto(slug: string, productoId: string): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/${slug}/productos/${productoId}`);
  }

  limpiarEstado(): void {
    this._tienda.set(null);
    this._categorias.set([]);
    this._productos.set([]);
    this._paginacion.set(null);
  }

  private actualizarTiendaYTema(tienda: TiendaPublica): void {
    this._tienda.set(tienda);
    const root = this.document.documentElement;
    if (tienda.colorPrimario) {
      root.style.setProperty('--color-primario', tienda.colorPrimario);
    }
    if (tienda.colorSecundario) {
      root.style.setProperty('--color-secundario', tienda.colorSecundario);
    }
  }
}
