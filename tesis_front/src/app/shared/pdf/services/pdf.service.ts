import { Injectable, NgZone } from '@angular/core';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

import { PdfAssetsService, AssetKey } from './pdf-assets.service';
import { PDF_TEMPLATES, PdfDocType, TemplateMap } from '../templates/registro-plantillas-pdf';

type TemplateDef<TData> = {
  type: PdfDocType;
  assetsNeeded?: AssetKey[];
  applyAssets?: (data: TData, assets: Record<AssetKey, string>) => void;
  build: (data: TData) => any;
};

@Injectable({ providedIn: 'root' })
export class PdfService {
  private vfsReady = false;

  constructor(
    private zone: NgZone,
    private assets: PdfAssetsService
  ) {
    this.initVfs();
  }

  private initVfs(): void {
    if (this.vfsReady) return;

    const fontsAny = pdfFonts as any;
    const looksLikeVfs =
      fontsAny && typeof fontsAny === 'object' &&
      (fontsAny['Roboto-Regular.ttf'] || fontsAny['Roboto-Medium.ttf']);

    const vfs =
      fontsAny?.pdfMake?.vfs ||
      fontsAny?.default?.pdfMake?.vfs ||
      (looksLikeVfs ? fontsAny : null);

    if (!vfs) throw new Error('pdfMake vfs no encontrado.');
    (pdfMake as any).vfs = vfs;
    this.vfsReady = true;
  }

  private getTemplateByType<T extends PdfDocType>(type: T): TemplateDef<TemplateMap[T]> {
    const tpl = (PDF_TEMPLATES[type] as unknown) as TemplateDef<TemplateMap[T]>;
    if (!tpl) throw new Error(`Template no registrada: ${type}`);
    return tpl;
  }

  private async buildDoc<T extends PdfDocType>(type: T, data: TemplateMap[T]): Promise<any> {
    this.initVfs();

    const tpl = this.getTemplateByType(type);

    if (tpl.assetsNeeded?.length) {
      const loaded = await this.assets.getMany(tpl.assetsNeeded);
      tpl.applyAssets?.(data, loaded);
    }

    return tpl.build(data);
  }

  async abrirEnNuevaPestanaCertificado<T extends PdfDocType>(type: T, data: TemplateMap[T]) {
    const doc = await this.buildDoc(type, data);
    (pdfMake as any).createPdf(doc).open();
  }

  async descargarCertificado<T extends PdfDocType>(type: T, data: TemplateMap[T], nombre = 'certificado.pdf') {
    const doc = await this.buildDoc(type, data);
    (pdfMake as any).createPdf(doc).download(nombre);
  }
}
