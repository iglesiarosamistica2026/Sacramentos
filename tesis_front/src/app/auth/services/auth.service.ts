import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { PeticionLogin, RespuestaLogin } from '../models/login';
import { Observable, tap } from 'rxjs';
import { AuthTokenData } from 'src/app/core/models/authTokenData';
import { jwtDecode } from 'jwt-decode';
import { PeticionRegister, RespuestaAuthToken } from 'src/app/auth/models/registrar';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  iniciarSesion(datos: PeticionLogin): Observable<any> {
    return this.http.post(`${this.apiUrl}auth/login`, datos, { withCredentials: true });
  }

  me(): Observable<{ user: AuthTokenData }> {
    return this.http.get<{ user: AuthTokenData }>(`${this.apiUrl}auth/me`, { withCredentials: true });
  }

  registrar(datos: PeticionRegister): Observable<RespuestaAuthToken> {
    return this.http.post<RespuestaAuthToken>(`${this.apiUrl}auth/register`, datos);
  }

  cerrarSesion(): Observable<any> {
    return this.http.post(`${this.apiUrl}auth/logout`, {}, { withCredentials: true });
  }
  private _user: AuthTokenData | null = null;

  setUser(u: AuthTokenData | null) { this._user = u; }
  getUser() { return this._user; }
  getRol() { return this._user?.rol ?? ''; }
  getNombre() { return this._user?.nombre ?? ''; }
  obtenerToken(): string | null {
    return sessionStorage.getItem('token');
  }

  estaAutenticado(): boolean {
    return !!this.obtenerToken();
  }

  obtenerDatosUsuario(): AuthTokenData | null {
    const token = this.obtenerToken();
    if (!token) return null;

    try {
      const payload: any = jwtDecode(token);

      return {
        id: payload.sub,
        nombre: payload.nombre,
        correo: payload.correo,
        rol: payload.rol,
      };
    } catch (error) {
      console.error('Error al decodificar el token', error);
      return null;
    }
  }

  obtenerNombreUsuario(): string {
    return this.obtenerDatosUsuario()?.nombre || '';
  }

  obtenerRolUsuario(): string {
    return this.obtenerDatosUsuario()?.rol || '';
  }
}