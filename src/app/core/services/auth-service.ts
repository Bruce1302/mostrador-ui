import { computed, inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthRequest, AuthResponse } from '../models/auth.model';
import { Observable, tap } from 'rxjs';

const TOKEN_STORAGE_KEY = 'mostrador_token';

@Service()
export class AuthService
{
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  // Estado privado: solo AuthService puede hacer .set()
  private readonly _token = signal<string | null>(this.cargarTokenInicial());

  // Estado publico de solo lectura para guards, interceptores y vistas
  readonly token = this._token.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this._token()));

  login(credentials: AuthRequest): Observable<AuthResponse>
  {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(({ token }) => {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
        this._token.set(token);
      }),
    );
  }

  logout(): void
  {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    this._token.set(null);
    this.router.navigate(['/dashboard/login']);
  }

  private cargarTokenInicial(): string | null
  {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }
}
