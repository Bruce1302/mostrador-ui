import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Categoria, CategoriaRequest } from '../models/categoria.model';
import { Observable, tap } from 'rxjs';

@Service()
export class CategoriaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/dashboard/categorias`;

  private readonly _categorias = signal<Categoria[]>([]);
  readonly categorias = this._categorias.asReadonly();

  listarCategorias(): Observable<Categoria[]> {
    return this.http
      .get<Categoria[]>(this.apiUrl)
      .pipe(tap((lista) => this._categorias.set(lista)));
  }

  crearCategoria(datos: CategoriaRequest): Observable<Categoria> {
    return this.http
      .post<Categoria>(this.apiUrl, datos)
      .pipe(
        tap((nueva) =>
          this._categorias.update((lista) =>
            [...lista, nueva].sort((a, b) => a.nombre.localeCompare(b.nombre)),
          ),
        ),
      );
  }

  actualizarCategoria(id: string, datos: CategoriaRequest): Observable<Categoria> {
    return this.http
      .put<Categoria>(`${this.apiUrl}/${id}`, datos)
      .pipe(
        tap((actualizada) =>
          this._categorias.update((lista) =>
            lista
              .map((c) => (c.id === id ? actualizada : c))
              .sort((a, b) => a.nombre.localeCompare(b.nombre)),
          ),
        ),
      );
  }

  eliminarCategoria(id: string): Observable<void>
  {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`)
      .pipe(tap(() => this._categorias.update((lista) => lista.filter((c) => c.id !== id))));
  }

  limpiarEstado(): void
  {
    this._categorias.set([]);
  }
}
