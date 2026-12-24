import { inject, Service, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Producto, ProductoRequest } from '../models/producto.model';
import { PageMetadata, PageResponse } from '../models/page.model';
import { Observable, tap } from 'rxjs';

export interface FiltroProductosDashboard {
  categoriaId?: string | null;
  buscar?: string | null;
  disponible?: boolean | null;
  destacado?: boolean | null;
  sort?: string;
  page?: number;
  size?: number;
}

@Service()
export class ProductoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/dashboard/productos`;

  private readonly _productos = signal<Producto[]>([]);
  private readonly _paginacion = signal<PageMetadata>({
    size: 20,
    number: 0,
    totalElements: 0,
    totalPages: 0,
  });

  readonly productos = this._productos.asReadonly();
  readonly paginacion = this._paginacion.asReadonly();

  listarProductos(filtros: FiltroProductosDashboard = {}): Observable<PageResponse<Producto>> {
    let params = new HttpParams()
      .set('page', String(filtros.page ?? 0))
      .set('size', String(filtros.size ?? 20));

    if (filtros.categoriaId) params = params.set('categoriaId', filtros.categoriaId);

    if (filtros.buscar?.trim()) params = params.set('buscar', filtros.buscar.trim());

    if (filtros.disponible !== null && filtros.disponible !== undefined)
      params = params.set('disponible', String(filtros.disponible));

    if (filtros.destacado !== null && filtros.destacado !== undefined)
      params = params.set('destacado', String(filtros.destacado));

    if (filtros.sort) params = params.set('sort', filtros.sort);

    return this.http.get<PageResponse<Producto>>(this.apiUrl, { params }).pipe(
      tap((respuesta) => {
        this._productos.set(respuesta.content);
        this._paginacion.set(respuesta.page);
      }),
    );
  }

  obtenerPorId(id: string): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/${id}`);
  }

  crearProducto(datos: ProductoRequest, archivos: File[]): Observable<Producto> {
    const formData = this.construirFormData(datos, archivos);

    return this.http.post<Producto>(this.apiUrl, formData).pipe(
      tap((creado) => {
        this._productos.update((lista) => [creado, ...lista]);
        this._paginacion.update((p) => ({
          ...p,
          totalElements: p.totalElements + 1,
        }));
      }),
    );
  }

  actualizarProducto(
    id: string,
    imagenesExistentes: string[],
    datos: ProductoRequest,
    archivosNuevos: File[] = [],
  ): Observable<Producto> {
    const payload = { ...datos, imagenes: imagenesExistentes };
    const formData = this.construirFormData(payload, archivosNuevos);

    return this.http.put<Producto>(`${this.apiUrl}/${id}`, formData).pipe(
      tap((actualizado) => {
        this._productos.update((lista) => lista.map((p) => (p.id === id ? actualizado : p)));
      }),
    );
  }

  cambiarDisponibilidad(id: string, disponible?: boolean): Observable<Producto> {
    let params = new HttpParams();

    if (disponible !== undefined) params = params.set('disponible', String(disponible));

    return this.http.patch<Producto>(`${this.apiUrl}/${id}/disponible`, null, { params }).pipe(
      tap((actualizado) => {
        this._productos.update((lista) => lista.map((p) => (p.id === id ? actualizado : p)));
      }),
    );
  }

  cambiarDestacado(id: string, destacado?: boolean): Observable<Producto> {
    let params = new HttpParams();
    if (destacado !== undefined) params = params.set('destacado', String(destacado));

    return this.http.patch<Producto>(`${this.apiUrl}/${id}/destacado`, null, { params }).pipe(
      tap((actualizado) => {
        this._productos.update((lista) => lista.map((p) => (p.id === id ? actualizado : p)));
      }),
    );
  }

  eliminarProducto(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this._productos.update((lista) => lista.filter((p) => p.id !== id));
        this._paginacion.update((p) => ({
          ...p,
          totalElements: Math.max(0, p.totalElements - 1),
        }));
      }),
    );
  }

  limpiarEstado(): void {
    this._productos.set([]);
    this._paginacion.set({ size: 20, number: 0, totalElements: 0, totalPages: 0 });
  }

  private construirFormData(datos: ProductoRequest, archivos: File[]): FormData {
    const formData = new FormData();
    const productoBlob = new Blob([JSON.stringify(datos)], {
      type: 'application/json',
    });

    formData.append('producto', productoBlob);

    for (const archivo of archivos) formData.append('files', archivo);

    return formData;
  }
}
