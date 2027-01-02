import { computed, inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthRequest, AuthResponse } from '../models/auth.model';
import { Observable, tap } from 'rxjs';
import { toast } from '@spartan-ng/brain/sonner';

const TOKEN_STORAGE_KEY = 'mostrador_token';

@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private expiracionTimer: ReturnType<typeof setTimeout> | null = null;

  // Estado privado: solo AuthService puede hacer .set()
  private readonly _token = signal<string | null>(this.cargarTokenInicial());

  // Estado publico de solo lectura para guards, interceptores y vistas
  readonly token = this._token.asReadonly();
  readonly isAuthenticated = computed(() => {
    const token = this._token();
    return Boolean(token) && !this.estaExpirado(token!);
  });

  constructor() {
    const tokenActual = this._token();
    if (tokenActual) {
      this.programarExpiracion(tokenActual);
    }
  }

  login(credentials: AuthRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(({ token }) => {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
        this._token.set(token);
        this.programarExpiracion(token);
      }),
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    this._token.set(null);
    this.router.navigate(['/dashboard/login']);
  }

  private cargarTokenInicial(): string | null {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  private obtenerExpiracionMs(token: string): number | null {
    try {
      const payloadBase64 = token.split('.')[1];
      if (!payloadBase64) return null;

      // Normaliza Base64URL a Base64 estándar
      const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64)) as { exp?: number };

      return payload.exp ? payload.exp * 1000 : null;
    } catch {
      return null;
    }
  }

  private estaExpirado(token: string): boolean {
    const expMs = this.obtenerExpiracionMs(token);
    return expMs === null || Date.now() >= expMs;
  }

  private programarExpiracion(token: string): void {
    this.limpiarTemporizador();
    const expMs = this.obtenerExpiracionMs(token);

    if (expMs === null) {
      this.logout();
      return;
    }

    const tiempoRestante = expMs - Date.now();
    if (tiempoRestante <= 0) {
      this.logout();
      return;
    }

    this.expiracionTimer = setTimeout(() => {
      toast.error('Tu sesión expiró. Vuelve a iniciar sesión.');
      this.logout();
    }, tiempoRestante);
  }

  private limpiarTemporizador(): void {
    if (this.expiracionTimer) {
      clearTimeout(this.expiracionTimer);
      this.expiracionTimer = null;
    }
  }
}
