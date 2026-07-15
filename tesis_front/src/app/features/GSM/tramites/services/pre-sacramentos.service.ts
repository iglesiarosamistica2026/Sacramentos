import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { preSacramentos } from '../models/pre-sacramentos';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class PreSacramentosService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarPreSacramentos(params?: {
    page?: number;
    limit?: number;
    feligres?: string;
    tipo?: string;
  }): Observable<PaginatedResponse<preSacramentos>> {

    let httpParams = new HttpParams();

    if (params?.feligres?.trim()) httpParams = httpParams.set('feligres', params.feligres.trim());
    if (params?.tipo?.trim()) httpParams = httpParams.set('tipo', params.tipo.trim());

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<preSacramentos>>(`${this.apiUrl}pre-sacramento`, {
      params: httpParams,
    });
  }


  crearPreSacramento(data: any) {
    return this.http.post(`${this.apiUrl}pre-sacramento`, data);
  }

  obtenerPreSacramentoPorId(id: number) {
    return this.http.get(`${this.apiUrl}pre-sacramento/${id}`);
  }

  actualizarPreSacramento(id: number, data: any) {
    return this.http.put(`${this.apiUrl}pre-sacramento/${id}`, data);
  }

  eliminarPreSacramento(id: number) {
    return this.http.delete(`${this.apiUrl}pre-sacramento/${id}`);
  }
}
