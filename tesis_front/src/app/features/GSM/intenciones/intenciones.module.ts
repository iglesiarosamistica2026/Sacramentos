import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IntencionesRoutingModule } from './intenciones-routing.module';
import { FormularioIntencionComponent } from './pages/formulario-intencion/formulario-intencion.component';
import { RegistrosIntencionComponent } from './pages/registros-intencion/registros-intencion.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    FormularioIntencionComponent,
    RegistrosIntencionComponent
  ],
  imports: [
    CommonModule,
    IntencionesRoutingModule,
    SharedModule
  ]
})
export class IntencionesModule { }
