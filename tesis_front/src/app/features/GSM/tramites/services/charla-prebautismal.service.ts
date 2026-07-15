import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { CertificadoCharlaBautizo } from '../models/charla-prebautismal';
import { PaginatedResponse } from 'src/app/core/models/paginated-response';


@Injectable({
  providedIn: 'root'
})
export class CharlaPrebautismalService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  listarCertificados(params?: {
    page?: number;
    limit?: number;
    feligres?: string;
    certificado_tipo?: string;
  }): Observable<PaginatedResponse<CertificadoCharlaBautizo>> {

    let httpParams = new HttpParams();

    if (params?.feligres?.trim()) httpParams = httpParams.set('feligres', params.feligres.trim());
    if (params?.certificado_tipo?.trim()) httpParams = httpParams.set('certificado_tipo', params.certificado_tipo.trim());

    httpParams = httpParams.set('page', String(params?.page ?? 1));
    httpParams = httpParams.set('limit', String(params?.limit ?? 10));

    return this.http.get<PaginatedResponse<CertificadoCharlaBautizo>>(
      `${this.apiUrl}charla-bautizo`,
      { params: httpParams }
    );
  }


  crearCertificado(data: any) {
    return this.http.post(`${this.apiUrl}charla-bautizo`, data);
  }

  obtenerCertificadoPorId(id: number) {
    return this.http.get(`${this.apiUrl}charla-bautizo/${id}`);
  }

  actualizarCertificado(id: number, data: any) {
    return this.http.put(`${this.apiUrl}charla-bautizo/${id}`, data);
  }

  eliminarCertificado(id: number) {
    return this.http.delete(`${this.apiUrl}charla-bautizo/${id}`);
  }
}
