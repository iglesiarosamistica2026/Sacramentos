// sacramentos.service.ts
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Sacramento } from '../models/sacramentos';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({ providedIn: 'root' })
export class SacramentosService {
  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }


  listarSacramentos(params?: {
    page?: number;
    limit?: number;
    feligres?: string;
    fechaInicio?: string;
    fechaFin?: string;
    tipo?: string;
    personaId?: number;
  }): Observable<PaginatedResponse<Sacramento>> {

    let httpParams = new HttpParams();

    if (params?.tipo?.trim()) httpParams = httpParams.set('tipo', params.tipo.trim());
    if (params?.feligres?.trim()) httpParams = httpParams.set('feligres', params.feligres.trim());
    if (params?.personaId) httpParams = httpParams.set('personaId', String(params.personaId));

    if (params?.fechaInicio) httpParams = httpParams.set('fechaInicio', params.fechaInicio);
    if (params?.fechaFin) httpParams = httpParams.set('fechaFin', params.fechaFin);

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<Sacramento>>(`${this.apiUrl}historial-sacramental`, {
      params: httpParams,
    });
  }


  crearSacramento(data: any): Observable<Sacramento> {
    return this.http.post<Sacramento>(`${this.apiUrl}historial-sacramental`, data);
  }

  eliminarSacramento(id: number) {
    return this.http.delete(`${this.apiUrl}historial-sacramental/${id}`);
  }

  obtenerSacramentoPorId(id: number): Observable<Sacramento> {
    return this.http.get<Sacramento>(`${this.apiUrl}historial-sacramental/${id}`);
  }

  actualizarSacramento(id: number, data: any): Observable<Sacramento> {
    return this.http.put<Sacramento>(`${this.apiUrl}historial-sacramental/${id}`, data);
  }
}
