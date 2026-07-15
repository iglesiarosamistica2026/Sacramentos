import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioBautismoComponent } from './pages/bautismo/formulario-bautismo/formulario-bautismo.component';
import { RegistrosBautismoComponent } from './pages/bautismo/registros-bautismo/registros-bautismo.component';
import { RegistrosComunionComponent } from './pages/comunion/Registros-comunion/registros-comunion.component';
import { FormularioComunionComponent } from './pages/comunion/formulario-comunion/formulario-comunion.component';
import { RegistrosConfirmacionComponent } from './pages/confirmacion/registros-confirmacion/registros-confirmacion.component';

import { FormularioMatrimonioComponent } from './pages/matrimonio/formulario-matrimonio/formulario-matrimonio.component';
import { RegistrosMatrimonioComponent } from './pages/matrimonio/registros-matrimonio/registros-matrimonio.component';
import { FormularioConfirmacionComponent } from './pages/confirmacion/formulario-confirmacion/formulario-confirmacion.component';



const routes: Routes = [
  { path: 'formulario-bautizo', component: FormularioBautismoComponent },
  { path: 'editar-bautizo/:id', component: FormularioBautismoComponent },
  { path: 'registros-bautizo', component: RegistrosBautismoComponent },

  { path: 'formulario-comunion', component: FormularioComunionComponent },
  { path: 'editar-comunion/:id', component: FormularioComunionComponent },
  { path: 'registros-comunion', component: RegistrosComunionComponent },

  { path: 'formulario-confirmacion', component: FormularioConfirmacionComponent },
  { path: 'editar-confirmacion/:id', component: FormularioConfirmacionComponent },
  { path: 'registros-confirmacion', component: RegistrosConfirmacionComponent },

  { path: 'formulario-matrimonio', component: FormularioMatrimonioComponent },
  { path: 'editar-matrimonio/:id', component: FormularioMatrimonioComponent },
  { path: 'registros-matrimonio', component: RegistrosMatrimonioComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SacramentosRoutingModule { }
