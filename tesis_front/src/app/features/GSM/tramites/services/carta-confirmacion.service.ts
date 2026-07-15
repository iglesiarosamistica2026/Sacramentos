import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { CartaConfirmacion } from '../models/carta-confirmacion';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';

@Injectable({
  providedIn: 'root'
})
export class CartaConfirmacionService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarCartaConfirmacion(params?: {
    page?: number;
    limit?: number;
    feligres?: string;
    tipo?: string;
  }): Observable<PaginatedResponse<CartaConfirmacion>> {

    let httpParams = new HttpParams();

    if (params?.feligres?.trim()) httpParams = httpParams.set('feligres', params.feligres.trim());
    if (params?.tipo?.trim()) httpParams = httpParams.set('tipo', params.tipo.trim());

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<CartaConfirmacion>>(
      `${this.apiUrl}carta-confirmacion`,
      { params: httpParams }
    );
  }


  crearCartaConfirmacion(data: any) {
    return this.http.post(`${this.apiUrl}carta-confirmacion`, data);
  }

  obtenerCartaConfirmacionPorId(id: number) {
    return this.http.get(`${this.apiUrl}carta-confirmacion/${id}`);
  }

  actualizarCartaConfirmacion(id: number, data: any) {
    return this.http.put(`${this.apiUrl}carta-confirmacion/${id}`, data);
  }

  eliminarCartaConfirmacion(id: number) {
    return this.http.delete(`${this.apiUrl}carta-confirmacion/${id}`);
  }
}
