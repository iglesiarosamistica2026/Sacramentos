import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioPermisosBautismoComponent } from './pages/permisos-bautismo/formulario-permisos-bautismo/formulario-permisos-bautismo.component';
import { RegistrosPermisosBautismoComponent } from './pages/permisos-bautismo/registros-permisos-bautismo/registros-permisos-bautismo.component';
import { FormularioPermisosComunionComponent } from './pages/permisos-comunion/formulario-permisos-comunion/formulario-permisos-comunion.component';
import { RegistrosPermisosComunionComponent } from './pages/permisos-comunion/registros-permisos-comunion/registros-permisos-comunion.component';
import { FormularioPermisosConfirmacionComponent } from './pages/permisos-confirmacion/formulario-permisos-confirmacion/formulario-permisos-confirmacion.component';
import { RegistrosPermisosConfirmacionComponent } from './pages/permisos-confirmacion/registros-permisos-confirmacion/registros-permisos-confirmacion.component';
import { FormularioPermisosMatrimonioComponent } from './pages/permisos-matrimonio/formulario-permisos-matrimonio/formulario-permisos-matrimonio.component';
import { RegistrosPermisosMatrimonioComponent } from './pages/permisos-matrimonio/registros-permisos-matrimonio/registros-permisos-matrimonio.component';


const routes: Routes = [
  { path: 'formulario-permiso-bautizo', component: FormularioPermisosBautismoComponent },
  { path: 'editar-permiso-bautizo/:id', component: FormularioPermisosBautismoComponent },
  { path: 'registros-permiso-bautizo', component: RegistrosPermisosBautismoComponent },

  { path: 'formulario-permiso-comunion', component: FormularioPermisosComunionComponent },
  { path: 'editar-permiso-comunion/:id', component: FormularioPermisosComunionComponent },
  { path: 'registros-permiso-comunion', component: RegistrosPermisosComunionComponent },

  { path: 'formulario-permiso-confirmacion', component: FormularioPermisosConfirmacionComponent },
  { path: 'editar-permiso-confirmacion/:id', component: FormularioPermisosConfirmacionComponent },
  { path: 'registros-permiso-confirmacion', component: RegistrosPermisosConfirmacionComponent },

  { path: 'formulario-permiso-matrimonio', component: FormularioPermisosMatrimonioComponent },
  { path: 'editar-permiso-matrimonio/:id', component: FormularioPermisosMatrimonioComponent },
  { path: 'registros-permiso-matrimonio', component: RegistrosPermisosMatrimonioComponent },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PermisosRoutingModule { }
