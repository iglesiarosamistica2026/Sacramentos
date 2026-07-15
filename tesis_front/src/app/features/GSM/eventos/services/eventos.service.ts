import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { Eventos } from '../models/eventos';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class EventosService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarEventos(params?: {
    page?: number;
    limit?: number;
    tipo_evento?: string;
    fechaInicio?: string;
    fechaFin?: string;
  }): Observable<PaginatedResponse<Eventos>> {

    let httpParams = new HttpParams();

    if (params?.tipo_evento?.trim()) httpParams = httpParams.set('tipo_evento', params.tipo_evento.trim());
    if (params?.fechaInicio) httpParams = httpParams.set('fechaInicio', params.fechaInicio);
    if (params?.fechaFin) httpParams = httpParams.set('fechaFin', params.fechaFin);

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<Eventos>>(`${this.apiUrl}eventos`, {
      params: httpParams,
    });
  }
  crearEvento(data: any) {
    return this.http.post(`${this.apiUrl}eventos/`, data);
  }

  eliminarEvento(id: number) {
    return this.http.delete(`${this.apiUrl}eventos/${id}`);
  }

  obtenerEventoPorId(id: number) {
    return this.http.get(`${this.apiUrl}eventos/${id}`);
  }

  actualizarEvento(id: number, data: any) {
    return this.http.put(`${this.apiUrl}eventos/${id}`, data);
  }
}
