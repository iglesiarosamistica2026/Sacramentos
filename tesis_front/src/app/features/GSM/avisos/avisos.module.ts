import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AvisosRoutingModule } from './avisos-routing.module';
import { FormularioComunionComponent } from './pages/aviso-comunion/formulario-comunion/formulario-comunion.component';
import { RegistrosComunionComponent } from './pages/aviso-comunion/registros-comunion/registros-comunion.component';
import { RegistrosConfirmacionComponent } from './pages/aviso-confirmacion/registros-confirmacion/registros-confirmacion.component';
import { FormularioConfirmacionComponent } from './pages/aviso-confirmacion/formulario-confirmacion/formulario-confirmacion.component';
import { FormularioMatrimonioComponent } from './pages/aviso-matrimonio/formulario-matrimonio/formulario-matrimonio.component';
import { RegistrosMatrimonioComponent } from './pages/aviso-matrimonio/registros-matrimonio/registros-matrimonio.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    FormularioComunionComponent,
    RegistrosComunionComponent,
    RegistrosConfirmacionComponent,
    FormularioConfirmacionComponent,
    FormularioMatrimonioComponent,
    RegistrosMatrimonioComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    AvisosRoutingModule
  ]
})
export class AvisosModule { }
