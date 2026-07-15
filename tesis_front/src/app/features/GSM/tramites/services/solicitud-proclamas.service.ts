import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { SolicitudProclamas } from '../models/solicitud-proclamas';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class SolicitudProclamasService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarSolicitudProclamas(params?: {
    page?: number;
    limit?: number;
    feligres?: string;
  }): Observable<PaginatedResponse<SolicitudProclamas>> {

    let httpParams = new HttpParams();

    if (params?.feligres?.trim()) httpParams = httpParams.set('feligres', params.feligres.trim());

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<SolicitudProclamas>>(
      `${this.apiUrl}solicitud-proclamas`,
      { params: httpParams }
    );
  }

  crearSolicitudProclamas(data: any) {
    return this.http.post(`${this.apiUrl}solicitud-proclamas`, data);
  }

  obtenerSolicitudProclamasPorId(id: number) {
    return this.http.get(`${this.apiUrl}solicitud-proclamas/${id}`);
  }

  actualizarSolicitudProclamas(id: number, data: any) {
    return this.http.put(`${this.apiUrl}solicitud-proclamas/${id}`, data);
  }

  eliminarSolicitudProclamas(id: number) {
    return this.http.delete(`${this.apiUrl}solicitud-proclamas/${id}`);
  }
}
