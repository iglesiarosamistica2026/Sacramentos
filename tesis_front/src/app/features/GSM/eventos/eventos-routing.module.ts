import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioEventosComponent } from './pages/formulario-eventos/formulario-eventos.component';
import { RegistrosEventosComponent } from './pages/registros-eventos/registros-eventos.component';

const routes: Routes = [
  { path: 'formulario-eventos', component: FormularioEventosComponent },
  { path: 'editar-evento/:id', component: FormularioEventosComponent },
  { path: 'registros-eventos', component: RegistrosEventosComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EventosRoutingModule { }
