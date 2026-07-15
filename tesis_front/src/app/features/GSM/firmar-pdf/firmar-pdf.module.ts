import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FirmarPdfRoutingModule } from './firmar-pdf-routing.module';
import { PdfComponent } from './pages/pdf/pdf.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    PdfComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    FirmarPdfRoutingModule
  ]
})
export class FirmarPdfModule { }
