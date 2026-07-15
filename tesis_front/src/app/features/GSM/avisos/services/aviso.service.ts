import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Avisos } from '../models/aviso';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';


@Injectable({
  providedIn: 'root'
})
export class AvisoService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarAvisos(params?: {
    page?: number;
    limit?: number;
    feligres?: string;
    tipo?: string;
    personaId?: number;
  }): Observable<PaginatedResponse<Avisos>> {

    let httpParams = new HttpParams();

    if (params?.feligres?.trim()) httpParams = httpParams.set('feligres', params.feligres.trim());
    if (params?.tipo?.trim()) httpParams = httpParams.set('tipo', params.tipo.trim());
    if (params?.personaId) httpParams = httpParams.set('personaId', String(params.personaId));

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<Avisos>>(`${this.apiUrl}aviso/`, { params: httpParams });
  }


  obtenerAvisoPorId(id: number): Observable<Avisos> {
    return this.http.get<Avisos>(`${this.apiUrl}aviso/${id}`);
  }

  crearAviso(data: any) {
    return this.http.post(`${this.apiUrl}aviso/`, data);
  }

  actualizarAviso(id: number, data: any) {
    return this.http.put(`${this.apiUrl}aviso/${id}`, data);
  }

  eliminarAviso(id: number) {
    return this.http.delete(`${this.apiUrl}aviso/${id}`);
  }
}
