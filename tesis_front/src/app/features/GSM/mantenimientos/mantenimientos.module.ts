import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MantenimientosRoutingModule } from './mantenimientos-routing.module';
import { FormularioMantenimientoComponent } from './pages/formulario-mantenimiento/formulario-mantenimiento.component';
import { RegistrosMantenimientoComponent } from './pages/registros-mantenimiento/registros-mantenimiento.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    FormularioMantenimientoComponent,
    RegistrosMantenimientoComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    MantenimientosRoutingModule
  ]
})
export class MantenimientosModule { }
