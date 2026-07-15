import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioUsuarioComponent } from './pages/formulario-usuario/formulario-usuario.component';
import { RegistrosUsuarioComponent } from './pages/registros-usuario/registros-usuario.component';

const routes: Routes = [
  {
    path: 'formulario',
    component: FormularioUsuarioComponent
  },
  {
    path: 'editar/:id',
    component: FormularioUsuarioComponent
  },
  {
    path: 'registros',
    component: RegistrosUsuarioComponent
  },
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UsuariosRoutingModule { }
