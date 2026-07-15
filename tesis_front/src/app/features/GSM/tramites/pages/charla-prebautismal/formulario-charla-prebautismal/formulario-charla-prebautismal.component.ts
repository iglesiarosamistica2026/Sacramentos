import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AlertasService } from 'src/app/core/services/alertas.service';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';

import { CharlaPrebautismalService } from '../../../services/charla-prebautismal.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';

import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';

type FeligresItem = Feligres & { nombreCompleto?: string };
type MinistroItem = Ministro & { nombreCompleto?: string };

@Component({
  selector: 'app-formulario-charla-prebautismal',
  templateUrl: './formulario-charla-prebautismal.component.html',
  styleUrls: ['./formulario-charla-prebautismal.component.css']
})
export class FormularioCharlaPrebautismalComponent implements OnInit {

  idCharla!: number;
  loading = false;

  parroquias: Parametros[] = [];

  feligresBautizar: FeligresItem[] = [];
  feligresMadre: FeligresItem[] = [];
  feligresPadre: FeligresItem[] = [];
  feligresPadrino: FeligresItem[] = [];
  feligresMadrina: FeligresItem[] = [];

  loadingBautizar = false;
  loadingMadre = false;
  loadingPadre = false;
  loadingPadrino = false;
  loadingMadrina = false;


  formularioCharla: FormGroup = this.fb.group({
    fecha: [''],
    parroquia: [''],
    certificado_tipo: ['PADRES'],
    feligres_bautizar: [null],
    madre: [null],
    padre: [null],
    padrino: [null],
    madrina: [null],
    vicario_parroquial: [null],
    vicario_episcopal: [null],
    observacion: [null],
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private alertas: AlertasService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private charlaService: CharlaPrebautismalService,
    private parametrosService: MantenimientoService,
  ) { }

  ngOnInit(): void {
    this.idCharla = Number(this.route.snapshot.paramMap.get('id')) || 0;

    this.cargarParroquias();

    this.aplicarReglasPorTipo(this.formularioCharla.get('certificado_tipo')?.value);
    this.formularioCharla.get('certificado_tipo')?.valueChanges.subscribe(tipo => {
      this.aplicarReglasPorTipo(tipo);
    });

    if (this.esEdicion()) {
      this.cargarDatosEdicion();
    }
  }

  cargarParroquias(): void {
    this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 1000 }).subscribe({
      next: (resp: any) => this.parroquias = resp?.data ?? [],
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron cargar Parroquias');
      }
    });
  }


  esEdicion(): boolean {
    return !!this.idCharla;
  }

  private toNumber(v: any): number {
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  buscarFeligres(term: string, target: 'bautizar' | 'madre' | 'padre' | 'padrino' | 'madrina'): void {
    const value = (term || '').trim();
    if (value.length < 3) {
      this.setTargetList(target, []);
      return;
    }

    this.setTargetLoading(target, true);

    this.feligresService.listarFeligres({ nombreCompleto: value })
      .pipe(finalize(() => this.setTargetLoading(target, false)))
      .subscribe({
        next: (resp: any) => {
          const lista = resp?.data ?? [];

          const data = (lista ?? []).map((f: any) => ({
            ...f,
            id: this.toNumber(f.id),
            nombreCompleto: `${f.nombres ?? ''} ${f.apellidos ?? ''}`.trim()
          }));

          this.setTargetList(target, data);
        },
        error: () => this.setTargetList(target, [])
      });
  }

  private setTargetList(target: 'bautizar' | 'madre' | 'padre' | 'padrino' | 'madrina', data: FeligresItem[]): void {
    if (target === 'bautizar') this.feligresBautizar = data;
    if (target === 'madre') this.feligresMadre = data;
    if (target === 'padre') this.feligresPadre = data;
    if (target === 'padrino') this.feligresPadrino = data;
    if (target === 'madrina') this.feligresMadrina = data;
  }

  private setTargetLoading(target: 'bautizar' | 'madre' | 'padre' | 'padrino' | 'madrina', val: boolean): void {
    if (target === 'bautizar') this.loadingBautizar = val;
    if (target === 'madre') this.loadingMadre = val;
    if (target === 'padre') this.loadingPadre = val;
    if (target === 'padrino') this.loadingPadrino = val;
    if (target === 'madrina') this.loadingMadrina = val;
  }

  private precargarFeligresPorId(id: any, target: 'bautizar' | 'madre' | 'padre' | 'padrino' | 'madrina', controlName: string): void {
    const numericId = this.toNumber(id);
    if (!numericId) return;

    this.feligresService.obtenerFeligresPorId(numericId).subscribe({
      next: (resp: any) => {
        const f = resp?.data ?? resp;
        const item: FeligresItem = {
          ...f,
          id: this.toNumber(f.id),
          nombreCompleto: `${f.nombres ?? ''} ${f.apellidos ?? ''}`.trim()
        };

        const current = (
          target === 'bautizar' ? this.feligresBautizar :
            target === 'madre' ? this.feligresMadre :
              target === 'padre' ? this.feligresPadre :
                target === 'padrino' ? this.feligresPadrino :
                  this.feligresMadrina
        );

        if (!current.some(x => this.toNumber(x.id) === item.id)) {
          this.setTargetList(target, [item, ...current]);
        }

        this.formularioCharla.get(controlName)?.setValue(item.id, { emitEvent: false });
      }
    });
  }

  private aplicarReglasPorTipo(tipo: 'PADRES' | 'PADRINOS' | string): void {
    const madreCtrl = this.formularioCharla.get('madre');
    const padreCtrl = this.formularioCharla.get('padre');
    const padrinoCtrl = this.formularioCharla.get('padrino');
    const madrinaCtrl = this.formularioCharla.get('madrina');

    if (tipo === 'PADRES') {
      madreCtrl?.enable({ emitEvent: false });
      padreCtrl?.enable({ emitEvent: false });

      padrinoCtrl?.setValue(null, { emitEvent: false });
      madrinaCtrl?.setValue(null, { emitEvent: false });
      padrinoCtrl?.disable({ emitEvent: false });
      madrinaCtrl?.disable({ emitEvent: false });
    }

    if (tipo === 'PADRINOS') {
      padrinoCtrl?.enable({ emitEvent: false });
      madrinaCtrl?.enable({ emitEvent: false });

      madreCtrl?.setValue(null, { emitEvent: false });
      padreCtrl?.setValue(null, { emitEvent: false });
      madreCtrl?.disable({ emitEvent: false });
      padreCtrl?.disable({ emitEvent: false });
    }
  }

  cargarDatosEdicion(): void {
    this.charlaService.obtenerCertificadoPorId(this.idCharla).subscribe({
      next: (data: any) => {
        const patch = {
          fecha: data.fecha ? String(data.fecha).substring(0, 10) : '',
          parroquia: data.parroquia ?? '',
          certificado_tipo: data.certificado_tipo ?? 'PADRES',
          feligres_bautizar: this.toNumber(data.feligres_bautizar) || null,
          madre: this.toNumber(data.madre) || null,
          padre: this.toNumber(data.padre) || null,
          padrino: this.toNumber(data.padrino) || null,
          madrina: this.toNumber(data.madrina) || null,

          vicario_parroquial: data.vicario_parroquial ?? '',
          vicario_episcopal: data.vicario_episcopal ?? '',
          observacion: data.observacion ?? '',
        };

        this.formularioCharla.patchValue(patch, { emitEvent: false });
        this.aplicarReglasPorTipo(patch.certificado_tipo);

        this.precargarFeligresPorId(patch.feligres_bautizar, 'bautizar', 'feligres_bautizar');

        if (patch.certificado_tipo === 'PADRES') {
          this.precargarFeligresPorId(patch.madre, 'madre', 'madre');
          this.precargarFeligresPorId(patch.padre, 'padre', 'padre');
        } else {
          this.precargarFeligresPorId(patch.padrino, 'padrino', 'padrino');
          this.precargarFeligresPorId(patch.madrina, 'madrina', 'madrina');
        }

      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar el certificado');
      }
    });
  }

  private dateToNoShift(dateStr: any): string {
    const d = String(dateStr || '').slice(0, 10);
    if (!d) return '';
    return `${d}T12:00:00`;
  }

  agregar(): void {
    if (this.loading) return;

    this.loading = true;
    const v = this.formularioCharla.getRawValue();

    const payload: any = {
      ...v,
      feligres_bautizar: this.toNumber(v.feligres_bautizar) || null,
      madre: this.toNumber(v.madre) || null,
      padre: this.toNumber(v.padre) || null,
      padrino: this.toNumber(v.padrino) || null,
      madrina: this.toNumber(v.madrina) || null,

      vicario_parroquial: v.vicario_parroquial ?? '',
      vicario_episcopal: v.vicario_episcopal ?? '',
      observacion: v.observacion ?? '',
    };

    payload.fecha = this.dateToNoShift(payload.fecha);

    const request$ = this.esEdicion()
      ? this.charlaService.actualizarCertificado(this.idCharla, payload)
      : this.charlaService.crearCertificado(payload);

    request$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast('success', this.esEdicion() ? 'Actualizado correctamente' : 'Creado correctamente');
          this.regresar();
        },
        error: (err) => {
        }
      });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/tramites/registros-charla-prebautismal']);
  }
}
