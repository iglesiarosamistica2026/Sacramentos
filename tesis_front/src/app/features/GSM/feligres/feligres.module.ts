import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';


import { RegistrosFeligresComponent } from './pages/registros-feligres/registros-feligres.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { FormularioFeligresComponent } from './pages/formulario-feligres/formulario-feligres.component';
import { FeligresRoutingModule } from './feligres-routing.module';


@NgModule({
  declarations: [
    FormularioFeligresComponent,
    RegistrosFeligresComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    FeligresRoutingModule
  ],
  exports: [
    FormularioFeligresComponent,
    RegistrosFeligresComponent
  ]
})
export class FeligresModule { }
