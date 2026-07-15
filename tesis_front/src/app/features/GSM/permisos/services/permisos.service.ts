import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { Permisos } from '../models/permisos';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class PermisosService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }


  listarPermisos(params?: {
    page?: number;
    limit?: number;
    feligres?: string;
    tipo?: string;
    personaId?: number;
  }): Observable<PaginatedResponse<Permisos>> {

    let httpParams = new HttpParams();

    if (params?.feligres?.trim()) {
      httpParams = httpParams.set('feligres', params.feligres.trim());
    }
    if (params?.personaId) httpParams = httpParams.set('personaId', String(params.personaId));
    if (params?.tipo) {
      httpParams = httpParams.set('tipo', params.tipo);
    }

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<Permisos>>(
      `${this.apiUrl}permiso`,
      { params: httpParams }
    );
  }

  crearPermiso(data: any) {
    return this.http.post(`${this.apiUrl}permiso`, data);
  }

  obtenerPermisoPorId(id: number) {
    return this.http.get(`${this.apiUrl}permiso/${id}`);
  }

  actualizarPermiso(id: number, data: any) {
    return this.http.put(`${this.apiUrl}permiso/${id}`, data);
  }

  eliminarPermiso(id: number) {
    return this.http.delete(`${this.apiUrl}permiso/${id}`);
  }
}
