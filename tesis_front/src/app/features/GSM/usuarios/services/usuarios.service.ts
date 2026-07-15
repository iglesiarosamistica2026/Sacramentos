import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Usuario } from '../models/usuarios';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarUsuarios(params?: { page?: number; limit?: number; }): Observable<PaginatedResponse<Usuario>> {
    let httpParams = new HttpParams();
    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<Usuario>>(`${this.apiUrl}usuarios/`, { params: httpParams });
  }


  eliminarUsuario(id: number) {
    return this.http.delete(`${this.apiUrl}usuarios/${id}`);
  }

  obtenerUsuarioPorId(id: number) {
    return this.http.get<Usuario>(`${this.apiUrl}usuarios/${id}`);
  }

  actualizarUsuario(id: number, data: any) {
    return this.http.put(`${this.apiUrl}usuarios/${id}`, data);
  }

  cambiarContrasena(id: number, nuevaContrasena: string) {
    return this.http.put(`${this.apiUrl}usuarios/${id}/password`, {
      nuevaContrasena,
    });
  }
}
