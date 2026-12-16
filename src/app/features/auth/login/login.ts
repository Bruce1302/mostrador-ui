import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { AuthRequest } from '../../../core/models/auth.model';
import { form, FormField, required } from '@angular/forms/signals';
import { NgIcon } from '@ng-icons/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { NgOptimizedImage } from '@angular/common';
import { HlmInputImports } from '@spartan-ng/helm/input';

@Component({
  imports: [NgIcon, HlmButton, FormField, NgOptimizedImage, HlmInputImports],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly cargando = signal(false);
  protected readonly mostrarPassword = signal(false);

  protected readonly credenciales = signal<AuthRequest>({
    codigoTienda: '',
    username: '',
    password: '',
  });

  protected readonly loginForm = form(this.credenciales, (schema) => {
    required(schema.codigoTienda, { message: 'Ingresa el código de tu tienda' });
    required(schema.username, { message: 'Ingresa tu usuario' });
    required(schema.password, { message: 'Ingresa tu contraseña' });
  });

  protected togglePassword(): void {
    this.mostrarPassword.update((v) => !v);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();

    if (this.loginForm().invalid() || this.cargando()) return;

    this.cargando.set(true);

    this.authService.login(this.credenciales()).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        // El errorInterceptor ya muestra el toast con el mensaje exacto del backend
        this.cargando.set(false);
      },
    });
  }
}
