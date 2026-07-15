import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioMantenimientoComponent } from './pages/formulario-mantenimiento/formulario-mantenimiento.component';
import { RegistrosMantenimientoComponent } from './pages/registros-mantenimiento/registros-mantenimiento.component';

const routes: Routes = [
  { path: 'formulario-mantenimiento', component: FormularioMantenimientoComponent },
  { path: 'editar-mantenimiento/:id', component: FormularioMantenimientoComponent },
  { path: 'registros-mantenimiento', component: RegistrosMantenimientoComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MantenimientosRoutingModule { }
