import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PdfComponent } from './pages/pdf/pdf.component';

const routes: Routes = [
  { path: 'fimar-documentos', component: PdfComponent },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FirmarPdfRoutingModule { }
