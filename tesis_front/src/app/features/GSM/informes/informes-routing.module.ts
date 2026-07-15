import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReporteComponent } from './pages/reporte/reporte.component';
import { ReporteMisasComponent } from './pages/reporte-misas/reporte-misas.component';
import { ReportesEventosComponent } from './pages/reportes-eventos/reportes-eventos.component';

const routes: Routes = [
  { path: 'reporte-sacrametos', component: ReporteComponent },
  { path: 'reporte-misas', component: ReporteMisasComponent },
  { path: 'reporte-eventos', component: ReportesEventosComponent },
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class InformesRoutingModule { }
