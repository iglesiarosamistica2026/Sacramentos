import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { InformesRoutingModule } from './informes-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReporteComponent } from './pages/reporte/reporte.component';
import { ReporteMisasComponent } from './pages/reporte-misas/reporte-misas.component';
import { ReportesEventosComponent } from './pages/reportes-eventos/reportes-eventos.component';


@NgModule({
  declarations: [
    ReporteComponent,
    ReporteMisasComponent,
    ReportesEventosComponent
  ],
  imports: [
    CommonModule,
    InformesRoutingModule,
    SharedModule
  ]
})
export class InformesModule { }
