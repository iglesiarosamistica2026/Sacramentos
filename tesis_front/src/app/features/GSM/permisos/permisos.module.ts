import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PermisosRoutingModule } from './permisos-routing.module';
import { FormularioPermisosBautismoComponent } from './pages/permisos-bautismo/formulario-permisos-bautismo/formulario-permisos-bautismo.component';
import { RegistrosPermisosBautismoComponent } from './pages/permisos-bautismo/registros-permisos-bautismo/registros-permisos-bautismo.component';
import { RegistrosPermisosComunionComponent } from './pages/permisos-comunion/registros-permisos-comunion/registros-permisos-comunion.component';
import { FormularioPermisosComunionComponent } from './pages/permisos-comunion/formulario-permisos-comunion/formulario-permisos-comunion.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { RegistrosPermisosMatrimonioComponent } from './pages/permisos-matrimonio/registros-permisos-matrimonio/registros-permisos-matrimonio.component';
import { FormularioPermisosMatrimonioComponent } from './pages/permisos-matrimonio/formulario-permisos-matrimonio/formulario-permisos-matrimonio.component';
import { FormularioPermisosConfirmacionComponent } from './pages/permisos-confirmacion/formulario-permisos-confirmacion/formulario-permisos-confirmacion.component';
import { RegistrosPermisosConfirmacionComponent } from './pages/permisos-confirmacion/registros-permisos-confirmacion/registros-permisos-confirmacion.component';

@NgModule({
  declarations: [
    FormularioPermisosBautismoComponent,
    RegistrosPermisosBautismoComponent,
    RegistrosPermisosComunionComponent,
    FormularioPermisosComunionComponent,
    RegistrosPermisosMatrimonioComponent,
    FormularioPermisosMatrimonioComponent,
    FormularioPermisosConfirmacionComponent,
    RegistrosPermisosConfirmacionComponent,

  ],
  imports: [
    CommonModule,
    PermisosRoutingModule,
    SharedModule
  ]
})
export class PermisosModule { }
