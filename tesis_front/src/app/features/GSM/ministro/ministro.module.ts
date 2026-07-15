import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MinistroRoutingModule } from './ministro-routing.module';
import { FormularioMinistroComponent } from './pages/formulario-ministro/formulario-ministro.component';
import { RegistrosMinistroComponent } from './pages/registros-ministro/registros-ministro.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    FormularioMinistroComponent,
    RegistrosMinistroComponent
  ],
  imports: [
    CommonModule,
    MinistroRoutingModule,
    SharedModule
  ],
  exports: [
    FormularioMinistroComponent,
    RegistrosMinistroComponent
  ]
})
export class MinistroModule { }
