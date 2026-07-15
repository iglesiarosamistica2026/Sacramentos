import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from './material/material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TablaRegistrosComponent } from './components/tabla-registros/tabla-registros.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';



@NgModule({
  declarations: [

    TablaRegistrosComponent,

  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    NgSelectModule,
    PdfViewerModule
  ],
  exports: [
    FormsModule,
    MaterialModule,
    CommonModule,
    ReactiveFormsModule,
    TablaRegistrosComponent,

    NgSelectModule,
    PdfViewerModule

  ]
})
export class SharedModule { }
