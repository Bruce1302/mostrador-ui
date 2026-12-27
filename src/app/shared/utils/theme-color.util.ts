export function aplicarColoresTienda(primario?: string | null, secundario?: string | null): void {
  const root = document.documentElement;
  root.style.setProperty('--color-primario', primario?.trim() || '#0F172A');
  root.style.setProperty('--color-secundario', secundario?.trim() || '#F59E0B');
}
