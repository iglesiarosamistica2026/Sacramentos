import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FormularioComunionComponent } from './pages/aviso-comunion/formulario-comunion/formulario-comunion.component';
import { RegistrosComunionComponent } from './pages/aviso-comunion/registros-comunion/registros-comunion.component';
import { FormularioConfirmacionComponent } from './pages/aviso-confirmacion/formulario-confirmacion/formulario-confirmacion.component';
import { RegistrosConfirmacionComponent } from './pages/aviso-confirmacion/registros-confirmacion/registros-confirmacion.component';
import { FormularioMatrimonioComponent } from './pages/aviso-matrimonio/formulario-matrimonio/formulario-matrimonio.component';
import { RegistrosMatrimonioComponent } from './pages/aviso-matrimonio/registros-matrimonio/registros-matrimonio.component';

const routes: Routes = [
  { path: 'formulario-aviso-comunion', component: FormularioComunionComponent },
  { path: 'editar-aviso-comunion/:id', component: FormularioComunionComponent },
  { path: 'registros-aviso-comunion', component: RegistrosComunionComponent },

  { path: 'formulario-aviso-confirmacion', component: FormularioConfirmacionComponent },
  { path: 'editar-aviso-confirmacion/:id', component: FormularioConfirmacionComponent },
  { path: 'registros-aviso-confirmacion', component: RegistrosConfirmacionComponent },


  { path: 'formulario-aviso-matrimonio', component: FormularioMatrimonioComponent },
  { path: 'editar-aviso-matrimonio/:id', component: FormularioMatrimonioComponent },
  { path: 'registros-aviso-matrimonio', component: RegistrosMatrimonioComponent },

];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AvisosRoutingModule { }
