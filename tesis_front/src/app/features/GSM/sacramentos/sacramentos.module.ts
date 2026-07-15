import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SacramentosRoutingModule } from './sacramentos-routing.module';
import { FormularioBautismoComponent } from './pages/bautismo/formulario-bautismo/formulario-bautismo.component';
import { RegistrosBautismoComponent } from './pages/bautismo/registros-bautismo/registros-bautismo.component';
import { FormularioComunionComponent } from './pages/comunion/formulario-comunion/formulario-comunion.component';
import { RegistrosComunionComponent } from './pages/comunion/Registros-comunion/registros-comunion.component';

import { SharedModule } from 'src/app/shared/shared.module';

import { RegistrosConfirmacionComponent } from './pages/confirmacion/registros-confirmacion/registros-confirmacion.component';
import { RegistrosMatrimonioComponent } from './pages/matrimonio/registros-matrimonio/registros-matrimonio.component';
import { FormularioMatrimonioComponent } from './pages/matrimonio/formulario-matrimonio/formulario-matrimonio.component';
import { FormularioConfirmacionComponent } from './pages/confirmacion/formulario-confirmacion/formulario-confirmacion.component';



@NgModule({
  declarations: [

    FormularioBautismoComponent,
    RegistrosBautismoComponent,
    FormularioComunionComponent,
    RegistrosComunionComponent,
    FormularioConfirmacionComponent,
    RegistrosConfirmacionComponent,
    RegistrosMatrimonioComponent,
    FormularioMatrimonioComponent,


  ],
  imports: [
    CommonModule,
    SacramentosRoutingModule,
    SharedModule
  ]
})
export class SacramentosModule { }
