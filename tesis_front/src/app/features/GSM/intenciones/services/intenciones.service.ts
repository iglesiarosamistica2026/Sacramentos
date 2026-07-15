import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Intencion } from '../models/intenciones';
import { Observable } from 'rxjs';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({ providedIn: 'root' })
export class IntencionesService {
  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarIntenciones(params?: {
    page?: number;
    limit?: number;
    persona_ofrece?: string;
    horario_misa?: string;
    motivo_misa?: string;
    fechaInicio?: string;
    fechaFin?: string;
  }): Observable<PaginatedResponse<Intencion>> {

    let httpParams = new HttpParams();

    if (params?.persona_ofrece?.trim()) httpParams = httpParams.set('persona_ofrece', params.persona_ofrece.trim());
    if (params?.horario_misa?.trim()) httpParams = httpParams.set('horario_misa', params.horario_misa.trim());
    if (params?.motivo_misa?.trim()) httpParams = httpParams.set('motivo_misa', params.motivo_misa.trim());
    if (params?.fechaInicio) httpParams = httpParams.set('fechaInicio', params.fechaInicio);
    if (params?.fechaFin) httpParams = httpParams.set('fechaFin', params.fechaFin);

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<Intencion>>(`${this.apiUrl}intencion`, {
      params: httpParams,
    });
  }

  crearIntencion(data: any) {
    return this.http.post(`${this.apiUrl}intencion/`, data);
  }

  eliminarIntencion(id: number) {
    return this.http.delete(`${this.apiUrl}intencion/${id}`);
  }

  obtenerIntencionPorId(id: number) {
    return this.http.get(`${this.apiUrl}intencion/${id}`);
  }

  actualizarIntencion(id: number, data: any) {
    return this.http.put(`${this.apiUrl}intencion/${id}`, data);
  }
}
