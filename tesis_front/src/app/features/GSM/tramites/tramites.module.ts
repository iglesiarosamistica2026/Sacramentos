import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TramitesRoutingModule } from './tramites-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { RegistrosPreSacramentosComponent } from './pages/preparacion-sacramentos/registros-pre-sacramentos/registros-pre-sacramentos.component';
import { FormularioPreSacramentosComponent } from './pages/preparacion-sacramentos/formulario-pre-sacramentos/formulario-pre-sacramentos.component';
import { FormularioProclamasComponent } from './pages/solicitud-proclamas/formulario-proclamas/formulario-proclamas.component';
import { RegistrosProclamasComponent } from './pages/solicitud-proclamas/registros-proclamas/registros-proclamas.component';
import { FormularioCartaConfirmacionComponent } from './pages/carta-confirmacion/formulario-carta-confirmacion/formulario-carta-confirmacion.component';
import { RegistrosCartaConfirmacionComponent } from './pages/carta-confirmacion/registros-carta-confirmacion/registros-carta-confirmacion.component';
import { FormularioCharlaPrebautismalComponent } from './pages/charla-prebautismal/formulario-charla-prebautismal/formulario-charla-prebautismal.component';
import { RegistrosCharlaPrebautismalComponent } from './pages/charla-prebautismal/registros-charla-prebautismal/registros-charla-prebautismal.component';


@NgModule({
  declarations: [
    RegistrosPreSacramentosComponent,
    FormularioPreSacramentosComponent,
    FormularioProclamasComponent,
    RegistrosProclamasComponent,
    FormularioCartaConfirmacionComponent,
    RegistrosCartaConfirmacionComponent,
    FormularioCharlaPrebautismalComponent,
    RegistrosCharlaPrebautismalComponent,
  ],
  imports: [
    CommonModule,
    TramitesRoutingModule,
    SharedModule
  ]
})
export class TramitesModule { }
