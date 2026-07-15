import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioMinistroComponent } from './pages/formulario-ministro/formulario-ministro.component';
import { RegistrosMinistroComponent } from './pages/registros-ministro/registros-ministro.component';

const routes: Routes = [
  {
    path: 'formulario',
    component: FormularioMinistroComponent
  },
  {
    path: 'editar/:id',
    component: FormularioMinistroComponent
  },
  {
    path: 'registros',
    component: RegistrosMinistroComponent
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MinistroRoutingModule { }
