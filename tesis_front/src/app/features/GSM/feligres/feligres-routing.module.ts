import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioFeligresComponent } from './pages/formulario-feligres/formulario-feligres.component';
import { RegistrosFeligresComponent } from './pages/registros-feligres/registros-feligres.component';

const routes: Routes = [
  {
    path: 'formulario',
    component: FormularioFeligresComponent
  },
  {
    path: 'editar/:id',
    component: FormularioFeligresComponent
  },
  {
    path: 'registros',
    component: RegistrosFeligresComponent
  },
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FeligresRoutingModule { }
