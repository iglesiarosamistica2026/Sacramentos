import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Parametros } from '../models/parametros';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({ providedIn: 'root' })
export class MantenimientoService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarParametros(params?: {
    tipos?: string;
    page?: number;
    limit?: number;
  }): Observable<PaginatedResponse<Parametros>> {

    let httpParams = new HttpParams()
      .set('gsm', '1')
      .set('page', String(params?.page ?? 1))
      .set('limit', String(params?.limit ?? 10));

    if (params?.tipos?.trim()) {
      httpParams = httpParams.set('tipos', params.tipos.trim());
    }

    return this.http.get<PaginatedResponse<Parametros>>(
      `${this.apiUrl}parametro/`,
      { params: httpParams }
    );
  }

  crearParametro(data: Partial<Parametros>) {
    return this.http.post(`${this.apiUrl}parametro/`, data);
  }

  eliminarParametro(id: number) {
    return this.http.delete(`${this.apiUrl}parametro/${id}`);
  }

  obtenerParametroPorId(id: number): Observable<Parametros> {
    return this.http.get<Parametros>(`${this.apiUrl}parametro/${id}`);
  }

  actualizarParametro(id: number, data: Partial<Parametros>) {
    return this.http.put(`${this.apiUrl}parametro/${id}`, data);
  }
}
