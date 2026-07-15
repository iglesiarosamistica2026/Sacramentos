import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UsuariosRoutingModule } from './usuarios-routing.module';
import { FormularioUsuarioComponent } from './pages/formulario-usuario/formulario-usuario.component';
import { RegistrosUsuarioComponent } from './pages/registros-usuario/registros-usuario.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    FormularioUsuarioComponent,
    RegistrosUsuarioComponent
  ],
  imports: [
    CommonModule,
    UsuariosRoutingModule,
    SharedModule
  ]
})
export class UsuariosModule { }
