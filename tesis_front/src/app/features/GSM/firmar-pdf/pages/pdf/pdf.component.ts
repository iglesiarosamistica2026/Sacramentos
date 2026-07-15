import { Component, ElementRef, ViewChild } from '@angular/core';
import * as pdfjsLib from 'pdfjs-dist';
import { PdfService } from '../../services/pdf.service';
import { AlertasService } from 'src/app/core/services/alertas.service';

(pdfjsLib as any).GlobalWorkerOptions.workerSrc = '/assets/pdf.worker.min.js';

@Component({
  selector: 'app-pdf',
  templateUrl: './pdf.component.html',
  styleUrls: ['./pdf.component.css']
})
export class PdfComponent {

  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;
  @ViewChild('p12Input') p12InputRef!: ElementRef<HTMLInputElement>;

  file: File | null = null;
  p12File: File | null = null;

  private pdfBytes: ArrayBuffer | null = null;
  private pdfDoc: any = null;

  loadingSign = false;
  loadingPdf = false;

  pageNumber = 1;
  private scale = 1.;

  private pageW = 0;
  private pageH = 0;
  private currentViewport: any = null;

  p12Passphrase = '';

  sigW = 220;
  sigH = 80;
  rect = { x: 50, y: 50, w: 220, h: 80 };
  rectInfo = '';

  constructor(
    private pdfService: PdfService,
    private alertas: AlertasService,
  ) {
    this.updateRectInfo();
  }

  async onPickFile(ev: Event) {
    const input = ev.target as HTMLInputElement;
    if (!input.files?.length) return;

    this.loadingPdf = true;
    try {
      this.file = input.files[0];
      this.pdfBytes = await this.file.arrayBuffer();
      await this.loadPdf();
      await this.render();
    } catch (e) {
      console.error(e);
      this.alertas.toast('error', 'Error al cargar el PDF');
      this.limpiarPdf();
    } finally {
      this.loadingPdf = false;
    }
  }

  onPickP12(ev: Event) {
    const input = ev.target as HTMLInputElement;
    if (!input.files?.length) return;

    const f = input.files[0];
    const name = (f.name || '').toLowerCase();

    if (!name.endsWith('.p12') && !name.endsWith('.pfx')) {
      this.alertas.toast('warning', 'Selecciona un archivo .p12 o .pfx');
      input.value = '';
      this.p12File = null;
      return;
    }

    this.p12File = f;
  }

  async loadPdf() {
    if (!this.pdfBytes) return;
    this.pdfDoc = await (pdfjsLib as any).getDocument({ data: this.pdfBytes }).promise;
    this.pageNumber = Math.max(1, Math.min(this.pageNumber, this.pdfDoc.numPages));
  }

  async onChangePage(ev: Event) {
    if (!this.pdfDoc) return;

    const v = Number((ev.target as HTMLInputElement).value);
    if (!Number.isFinite(v)) return;

    this.loadingPdf = true;
    try {
      this.pageNumber = Math.max(1, Math.min(v, this.pdfDoc.numPages));
      await this.render();
    } finally {
      this.loadingPdf = false;
    }
  }

  onChangeW(ev: Event) {
    const v = Number((ev.target as HTMLInputElement).value);
    if (!Number.isFinite(v) || v < 50) return;

    this.sigW = v;
    this.rect.w = v;

    this.clampRect();
    this.updateRectInfo();
    this.renderOverlayOnly();
  }

  onChangeH(ev: Event) {
    const v = Number((ev.target as HTMLInputElement).value);
    if (!Number.isFinite(v) || v < 30) return;

    this.sigH = v;
    this.rect.h = v;

    this.clampRect();
    this.updateRectInfo();
    this.renderOverlayOnly();
  }

  async render() {
    if (!this.pdfDoc) return;

    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d')!;
    const page = await this.pdfDoc.getPage(this.pageNumber);

    const viewport = page.getViewport({ scale: this.scale });
    this.currentViewport = viewport;
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const viewport1 = page.getViewport({ scale: 1 });
    this.pageW = viewport1.width;
    this.pageH = viewport1.height;

    await page.render({ canvasContext: ctx, viewport }).promise;

    this.drawOverlayRect(ctx);
  }

  onCanvasClick(ev: MouseEvent) {
    if (!this.pdfDoc || !this.currentViewport) return;

    const canvas = this.canvasRef.nativeElement;
    const bounds = canvas.getBoundingClientRect();

    const clickX = ev.clientX - bounds.left;
    const clickY = ev.clientY - bounds.top;

    const [pdfX, pdfY] = this.currentViewport.convertToPdfPoint(clickX, clickY);

    this.rect.x = pdfX;
    this.rect.y = pdfY - this.rect.h;

    this.clampRect();
    this.updateRectInfo();
    this.renderOverlayOnly();
  }

  private clampRect() {
    this.rect.x = Math.max(0, Math.min(this.rect.x, this.pageW - this.rect.w));
    this.rect.y = Math.max(0, Math.min(this.rect.y, this.pageH - this.rect.h));
  }

  private updateRectInfo() {
    this.rectInfo =
      `page=${this.pageNumber}, x=${this.rect.x.toFixed(1)}, y=${this.rect.y.toFixed(1)}, w=${this.rect.w}, h=${this.rect.h}`;
  }

  private async renderOverlayOnly() {
    await this.render();
  }

  private drawOverlayRect(ctx: CanvasRenderingContext2D) {
    if (!this.currentViewport) return;

    const [x1, y1] = this.currentViewport.convertToViewportPoint(this.rect.x, this.rect.y);
    const [x2, y2] = this.currentViewport.convertToViewportPoint(this.rect.x + this.rect.w, this.rect.y + this.rect.h);

    const x = Math.min(x1, x2);
    const y = Math.min(y1, y2);
    const w = Math.abs(x2 - x1);
    const h = Math.abs(y2 - y1);

    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    ctx.font = '12px Arial';
    ctx.fillText('Firma aquí', x + 6, y + 16);
    ctx.restore();
  }

  signAndDownload() {
    if (!this.file || !this.p12File || !this.p12Passphrase || this.loadingSign) return;

    this.loadingSign = true;

    this.pdfService
      .signPdf(
        this.file,
        this.p12File,
        {
          page: this.pageNumber,
          x: this.rect.x,
          y: this.rect.y,
          w: this.rect.w,
          h: this.rect.h,
        },
        this.p12Passphrase
      )
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'firmado.pdf';
          a.click();
          URL.revokeObjectURL(url);
          this.limpiarPdf();
          this.loadingSign = false;
        },
        error: () => {
          this.alertas.toast('error', 'Error al firmar PDF');
          this.loadingSign = false;
        },
      });
  }

  firmarPruebaEnv() {
    if (!this.file || this.loadingSign) return;
    this.loadingSign = true;

    this.pdfService.signPdfEnv(this.file, {
      page: this.pageNumber,
      x: this.rect.x,
      y: this.rect.y,
      w: this.rect.w,
      h: this.rect.h,
    }).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'firmado.pdf';
        a.click();
        URL.revokeObjectURL(url);
        this.loadingSign = false;
      },
      error: () => {
        this.alertas.toast('error', 'Error al firmar PDF (env)');
        this.loadingSign = false;
      }
    });
  }

  limpiarPdf() {
    this.file = null;
    this.p12File = null;

    this.pdfBytes = null;
    this.pdfDoc = null;

    this.p12Passphrase = '';
    this.pageNumber = 1;
    this.loadingPdf = false;

    this.rect = { x: 50, y: 50, w: this.sigW, h: this.sigH };
    this.updateRectInfo();

    const canvas = this.canvasRef?.nativeElement;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }

    if (this.fileInputRef) {
      this.fileInputRef.nativeElement.value = '';
    }

    if (this.p12InputRef) {
      this.p12InputRef.nativeElement.value = '';
    }
  }
}