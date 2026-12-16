import { DOCUMENT, inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Tienda, TiendaPerfilRequest } from '../models/tienda.model';
import { Observable, tap } from 'rxjs';

@Service()
export class TiendaService {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private readonly apiUrl = `${environment.apiUrl}/dashboard/tienda`;

  private readonly _tienda = signal<Tienda | null>(null);
  readonly tienda = this._tienda.asReadonly();

  obtenerMiTienda(): Observable<Tienda> {
    return this.http
      .get<Tienda>(this.apiUrl)
      .pipe(tap((tienda) => this.actualizarEstadoYTema(tienda)));
  }

  actualizarPerfil(datos: TiendaPerfilRequest): Observable<Tienda> {
    return this.http
      .put<Tienda>(this.apiUrl, datos)
      .pipe(tap((tienda) => this.actualizarEstadoYTema(tienda)));
  }

  actualizarLogo(archivo: File): Observable<Tienda>
  {
    const formData = new FormData();
    formData.append('file', archivo);

    return this.http
      .post<Tienda>(`${this.apiUrl}/logo`, formData)
      .pipe(tap((tienda) => this.actualizarEstadoYTema(tienda)));
  }

  limpiarEstado(): void
  {
    this._tienda.set(null);
  }

  private actualizarEstadoYTema(tienda: Tienda): void
  {
    this._tienda.set(tienda);
    const root = this.document.documentElement;

    if (tienda.colorPrimario)
      root.style.setProperty('--color-primario', tienda.colorPrimario);

    if (tienda.colorSecundario)
      root.style.setProperty('--color-secundario', tienda.colorSecundario);

  }
}
