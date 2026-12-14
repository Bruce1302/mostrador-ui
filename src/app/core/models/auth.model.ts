export interface AuthRequest
{
  codigoTienda: string;
  username: string;
  password: string;
}

export interface AuthResponse
{
  token: string;
}
