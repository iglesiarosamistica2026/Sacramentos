import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Feligres } from '../models/feligres';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({ providedIn: 'root' })
export class FeligresService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarFeligres(params?: {
    nombreCompleto?: string;
    page?: number;
    limit?: number;
  }): Observable<PaginatedResponse<Feligres>> {

    let httpParams = new HttpParams();

    if (params?.nombreCompleto?.trim()) {
      httpParams = httpParams.set('nombreCompleto', params.nombreCompleto.trim());
    }

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<Feligres>>(
      `${this.apiUrl}feligres`,
      { params: httpParams }
    );
  }

  crearFeligres(data: any) {
    return this.http.post(`${this.apiUrl}feligres/`, data);
  }

  eliminarFeligres(id: number) {
    return this.http.delete(`${this.apiUrl}feligres/${id}`);
  }

  obtenerFeligresPorId(id: number) {
    return this.http.get(`${this.apiUrl}feligres/${id}`);
  }

  actualizarFeligres(id: number, data: any) {
    return this.http.put(`${this.apiUrl}feligres/${id}`, data);
  }
}
