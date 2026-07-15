import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioIntencionComponent } from './pages/formulario-intencion/formulario-intencion.component';
import { RegistrosIntencionComponent } from './pages/registros-intencion/registros-intencion.component';

const routes: Routes = [
  { path: 'formulario-intencion', component: FormularioIntencionComponent },
  { path: 'editar-intencion/:id', component: FormularioIntencionComponent },
  { path: 'registros-intencion', component: RegistrosIntencionComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IntencionesRoutingModule { }
