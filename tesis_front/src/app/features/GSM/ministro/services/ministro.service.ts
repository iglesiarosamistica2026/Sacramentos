import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({ providedIn: 'root' })
export class MinistroService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarMinistros(params?: {
    nombreCompleto?: string;
    page?: number;
    limit?: number;
  }): Observable<PaginatedResponse<Ministro>> {

    let httpParams = new HttpParams();

    if (params?.nombreCompleto?.trim()) {
      httpParams = httpParams.set('nombreCompleto', params.nombreCompleto.trim());
    }

    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;

    httpParams = httpParams
      .set('page', String(page))
      .set('limit', String(limit));

    return this.http.get<PaginatedResponse<Ministro>>(
      `${this.apiUrl}ministro`,
      { params: httpParams }
    );
  }


  crearMinistro(data: any) {
    return this.http.post(`${this.apiUrl}ministro/`, data);
  }

  eliminarMinistro(id: number) {
    return this.http.delete(`${this.apiUrl}ministro/${id}`);
  }

  obtenerMinistroPorId(id: number) {
    return this.http.get(`${this.apiUrl}ministro/${id}`);
  }

  actualizarMinistro(id: number, data: any) {
    return this.http.put(`${this.apiUrl}ministro/${id}`, data);
  }
}
