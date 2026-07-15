import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';

import { PreSacramentosService } from '../../../services/pre-sacramentos.service';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { AlertasService } from 'src/app/core/services/alertas.service';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';

type FeligresItem = Feligres & { nombreCompleto?: string };

@Component({
  selector: 'app-formulario-pre-sacramentos',
  templateUrl: './formulario-pre-sacramentos.component.html',
  styleUrls: ['./formulario-pre-sacramentos.component.css']
})
export class FormularioPreSacramentosComponent implements OnInit {

  id!: number;

  feligreses: FeligresItem[] = [];
  ministros: (Ministro & { nombreCompleto?: string })[] = [];
  ministrosFiltrados: (Ministro & { nombreCompleto?: string })[] = [];
  loadingMinistros = false;
  loadingFeligres = false;

  sacramentos = [
    'Bautismo',
    'Comunión',
    'Confirmación',
    'Matrimonio'
  ];

  formulario: FormGroup = this.fb.group({
    fecha: [''],
    tipo_sacramento: [''],
    persona_sacramento: [null],
    vicario_parroquial: [''],
    vicario_episcopal: [''],
  });

  constructor(
    private fb: FormBuilder,
    private preSacramentosService: PreSacramentosService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private alertas: AlertasService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id')) || 0;

    // this.cargarMinistros();

    if (this.esEdicion()) {
      this.cargarPreSacramento();
    }
  }

  esEdicion(): boolean {
    return !!this.id;
  }

  private toNumber(v: any): number {
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  buscarFeligres(term: string): void {
    const value = (term || '').trim();
    if (value.length < 3) {
      this.feligreses = [];
      return;
    }

    this.loadingFeligres = true;

    this.feligresService.listarFeligres({ nombreCompleto: value })
      .pipe(finalize(() => this.loadingFeligres = false))
      .subscribe({
        next: (resp: any) => {
          const lista = resp?.data ?? [];

          this.feligreses = (lista ?? []).map((f: any) => ({
            ...f,
            id: this.toNumber(f.id),
            nombreCompleto: `${f.nombres ?? ''} ${f.apellidos ?? ''}`.trim()
          }));
        },

        error: () => this.feligreses = []
      });
  }

  // buscarMinistro(term: string) {
  //   const value = (term || '').trim();

  //   if (value.length < 3) {
  //     this.ministrosFiltrados = [];
  //     return;
  //   }

  //   this.loadingMinistros = true;

  //   this.ministroService.listarMinistros({ nombreCompleto: value })
  //     .pipe(finalize(() => this.loadingMinistros = false))
  //     .subscribe({
  //       next: (resp: any) => {
  //         const lista = resp?.data ?? [];

  //         this.ministrosFiltrados = (lista ?? []).map((m: any) => ({
  //           ...m,
  //           nombreCompleto: `${m.nombres} ${m.apellidos}`
  //         }));
  //       },

  //       error: () => this.ministrosFiltrados = []
  //     });
  // }


  // precargarMinistroEdicion(id: number) {
  //   if (this.ministrosFiltrados.some(x => Number(x.id) === id)) return;

  //   this.loadingMinistros = true;

  //   this.ministroService.obtenerMinistroPorId(id)
  //     .pipe(finalize(() => this.loadingMinistros = false))
  //     .subscribe({
  //       next: (m: any) => {
  //         const item = { ...m, nombreCompleto: `${m.nombres} ${m.apellidos}` };
  //         this.ministrosFiltrados = [item, ...this.ministrosFiltrados];

  //         this.formulario.get('vicario_parroquial')
  //           ?.setValue(Number(item.id), { emitEvent: false });
  //       },
  //       error: () => { }
  //     });
  // }


  private precargarFeligresPorId(id: any): void {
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

        if (!this.feligreses.some(x => this.toNumber(x.id) === item.id)) {
          this.feligreses = [item, ...this.feligreses];
        }

        this.formulario.get('persona_sacramento')?.setValue(item.id, { emitEvent: false });

      }
    });
  }

  // cargarMinistros(): void {
  //   this.ministroService.listarMinistros({ page: 1, limit: 1000 }).subscribe((resp: any) => {
  //     const lista = resp?.data ?? [];

  //     this.ministros = (lista ?? []).map((m: any) => ({
  //       ...m,
  //       id: this.toNumber(m.id),
  //       nombreCompleto: `${m.nombres ?? ''} ${m.apellidos ?? ''}`.trim()
  //     }));
  //   });
  // }


  cargarPreSacramento(): void {
    this.preSacramentosService.obtenerPreSacramentoPorId(this.id).subscribe({
      next: (data: any) => {
        const patch = {
          fecha: data.fecha ?? '',
          tipo_sacramento: data.tipo_sacramento ?? '',
          persona_sacramento: this.toNumber(data.persona_sacramento) || null,
          vicario_parroquial: data.vicario_parroquial || null,
          vicario_episcopal: data.vicario_episcopal || null,
        };

        this.formulario.patchValue(patch, { emitEvent: false });

        this.precargarFeligresPorId(patch.persona_sacramento);
        // const idMinistro = this.toNumber(patch.vicario_parroquial);
        // if (idMinistro) {
        //   this.precargarMinistroEdicion(idMinistro);
        // }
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

  guardar(): void {
    const payload = {
      ...this.formulario.value,
      persona_sacramento: this.toNumber(this.formulario.value.persona_sacramento) || null,
      vicario_parroquial: this.formulario.value.vicario_parroquial || null,
      vicario_episcopal: this.formulario.value.vicario_episcopal || null,
    };

    payload.fecha = this.dateToNoShift(payload.fecha);

    const request$ = this.esEdicion()
      ? this.preSacramentosService.actualizarPreSacramento(this.id, payload)
      : this.preSacramentosService.crearPreSacramento(payload);

    request$.subscribe({
      next: () => {
        this.alertas.toast('success', this.esEdicion() ? 'Certificado actualizado' : 'Certificado creado');
        this.regresar();
      },
      error: () => {
      }
    });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/tramites/registros-preparacion-sacramentos']);
  }
}
