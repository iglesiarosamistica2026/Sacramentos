import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EventosRoutingModule } from './eventos-routing.module';
import { RegistrosEventosComponent } from './pages/registros-eventos/registros-eventos.component';
import { FormularioEventosComponent } from './pages/formulario-eventos/formulario-eventos.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [

    FormularioEventosComponent,
    RegistrosEventosComponent
  ],
  imports: [
    CommonModule,
    EventosRoutingModule,
    SharedModule
  ]
})
export class EventosModule { }
