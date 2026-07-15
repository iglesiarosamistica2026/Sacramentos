import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

export interface SignRectPayload {
  page: number; // 1-based
  x: number;    // PDF points
  y: number;    // PDF points
  w: number;    // PDF points
  h: number;    // PDF points
}

@Injectable({ providedIn: 'root' })
export class PdfService {

  private apiUrl = environment.urlHost;

  constructor(private http: HttpClient) { }

  signPdf(file: File, p12File: File, rect: SignRectPayload, p12Passphrase: string) {
    const fd = new FormData();
    fd.append('pdf', file);
    fd.append('p12', p12File);

    fd.append('p12Passphrase', p12Passphrase);

    fd.append('page', String(rect.page));
    fd.append('x', String(rect.x));
    fd.append('y', String(rect.y));
    fd.append('w', String(rect.w));
    fd.append('h', String(rect.h));

    return this.http.post(`${this.apiUrl}pdf/sign-at-position`, fd, { responseType: 'blob' });
  }


  signPdfEnv(file: File, rect: SignRectPayload) {
    const fd = new FormData();
    fd.append('pdf', file);

    fd.append('page', String(rect.page));
    fd.append('x', String(rect.x));
    fd.append('y', String(rect.y));
    fd.append('w', String(rect.w));
    fd.append('h', String(rect.h));

    return this.http.post(`${this.apiUrl}pdf/sign-at-position-env`, fd, { responseType: 'blob' });
  }
}