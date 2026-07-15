import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AlertasService } from 'src/app/core/services/alertas.service';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';

import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';

import { SolicitudProclamasService } from '../../../services/solicitud-proclamas.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { forkJoin } from 'rxjs';

type FeligresItem = Feligres & { nombreCompleto?: string };
type MinistroItem = Ministro & { nombreCompleto?: string };

@Component({
  selector: 'app-formulario-proclamas',
  templateUrl: './formulario-proclamas.component.html',
  styleUrls: ['./formulario-proclamas.component.css']
})
export class FormularioProclamasComponent implements OnInit {

  idProclamas!: number;
  loading = false;
  ministrosFiltrados: (Ministro & { nombreCompleto?: string })[] = [];
  loadingMinistros = false;
  parroquias: Parametros[] = [];

  ministros: MinistroItem[] = [];

  feligresNovio: FeligresItem[] = [];
  feligresNovia: FeligresItem[] = [];
  loadingNovio = false;
  loadingNovia = false;

  formularioProclamas: FormGroup = this.fb.group({
    fecha: [''],
    parroquia: [''],
    novio: [null],
    novia: [null],
    parroco_dirigido: [null],
    vicario_parroquial: [''],
    vicario_episcopal: [''],
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private alertas: AlertasService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private proclamasService: SolicitudProclamasService,
    private parametrosService: MantenimientoService,
  ) { }

  ngOnInit(): void {
    this.idProclamas = Number(this.route.snapshot.paramMap.get('id')) || 0;

    this.cargarCombos();

    if (this.esEdicion()) {
      this.cargarDatosEdicion();
    }
  }

  esEdicion(): boolean {
    return !!this.idProclamas;
  }

  private toNumber(v: any): number {
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  private cargarCombos(): void {
    forkJoin({
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 1000 }),
    }).subscribe({
      next: ({ parroquiasResp }) => {
        this.parroquias = parroquiasResp?.data ?? [];
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron cargar los combos');
      }
    });
  }

  buscarFeligres(term: string, target: 'novio' | 'novia'): void {
    const value = (term || '').trim();
    if (value.length < 3) {
      if (target === 'novio') this.feligresNovio = [];
      if (target === 'novia') this.feligresNovia = [];
      return;
    }

    if (target === 'novio') this.loadingNovio = true;
    if (target === 'novia') this.loadingNovia = true;

    this.feligresService.listarFeligres({ nombreCompleto: value, page: 1, limit: 10 })
      .pipe(finalize(() => {
        if (target === 'novio') this.loadingNovio = false;
        if (target === 'novia') this.loadingNovia = false;
      }))
      .subscribe({
        next: (resp: any) => {
          const lista = resp?.data ?? [];

          const data = (lista ?? []).map((f: any) => ({
            ...f,
            id: this.toNumber(f.id),
            nombreCompleto: `${f.nombres ?? ''} ${f.apellidos ?? ''}`.trim()
          }));

          if (target === 'novio') this.feligresNovio = data;
          if (target === 'novia') this.feligresNovia = data;
        },
        error: () => {
          if (target === 'novio') this.feligresNovio = [];
          if (target === 'novia') this.feligresNovia = [];
        }
      });

  }

  buscarMinistro(term: string) {
    const value = (term || '').trim();

    if (value.length < 3) {
      this.ministrosFiltrados = [];
      return;
    }

    this.loadingMinistros = true;

    this.ministroService.listarMinistros({ nombreCompleto: value, page: 1, limit: 10 })
      .pipe(finalize(() => this.loadingMinistros = false))
      .subscribe({
        next: (resp: any) => {
          const lista = resp?.data ?? [];

          this.ministrosFiltrados = (lista ?? []).map((m: any) => ({
            ...m,
            nombreCompleto: `${m.nombres} ${m.apellidos}`
          }));
        },
        error: () => this.ministrosFiltrados = []
      });

  }

  private precargarFeligresPorId(id: any, target: 'novio' | 'novia'): void {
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

        if (target === 'novio') {
          if (!this.feligresNovio.some(x => this.toNumber(x.id) === item.id)) this.feligresNovio = [item, ...this.feligresNovio];
          this.formularioProclamas.get('novio')?.setValue(item.id, { emitEvent: false });
        }

        if (target === 'novia') {
          if (!this.feligresNovia.some(x => this.toNumber(x.id) === item.id)) this.feligresNovia = [item, ...this.feligresNovia];
          this.formularioProclamas.get('novia')?.setValue(item.id, { emitEvent: false });
        }
      }
    });
  }

  precargarMinistroEdicion(id: number) {
    if (this.ministrosFiltrados.some(x => Number(x.id) === id)) return;

    this.loadingMinistros = true;

    this.ministroService.obtenerMinistroPorId(id)
      .pipe(finalize(() => this.loadingMinistros = false))
      .subscribe({
        next: (m: any) => {
          const item = { ...m, nombreCompleto: `${m.nombres} ${m.apellidos}` };
          this.ministrosFiltrados = [item, ...this.ministrosFiltrados];

          this.formularioProclamas.get('parroco_dirigido')
            ?.setValue(Number(item.id), { emitEvent: false });
        },
        error: () => { }
      });
  }

  cargarDatosEdicion(): void {
    this.proclamasService.obtenerSolicitudProclamasPorId(this.idProclamas).subscribe({
      next: (data: any) => {
        const patch = {
          fecha: data.fecha ? String(data.fecha).substring(0, 10) : '',
          parroquia: data.parroquia ?? '',
          novio: this.toNumber(data.novio) || null,
          novia: this.toNumber(data.novia) || null,
          parroco_dirigido: this.toNumber(data.parroco_dirigido) || null,
          vicario_parroquial: data.vicario_parroquial ?? '',
          vicario_episcopal: data.vicario_episcopal ?? '',
        };

        this.formularioProclamas.patchValue(patch, { emitEvent: false });

        this.precargarFeligresPorId(patch.novio, 'novio');
        this.precargarFeligresPorId(patch.novia, 'novia');
        const idMinistro = this.toNumber(patch.parroco_dirigido);
        if (idMinistro) {
          this.precargarMinistroEdicion(idMinistro);
        }
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar la solicitud de proclamas');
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

    const v = this.formularioProclamas.value;

    const payload = {
      ...v,
      novio: this.toNumber(v.novio) || null,
      novia: this.toNumber(v.novia) || null,
      parroco_dirigido: this.toNumber(v.parroco_dirigido) || null,
    };

    payload.fecha = this.dateToNoShift(payload.fecha);

    const request$ = this.esEdicion()
      ? this.proclamasService.actualizarSolicitudProclamas(this.idProclamas, payload)
      : this.proclamasService.crearSolicitudProclamas(payload);

    request$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast(
            'success',
            this.esEdicion()
              ? 'Solicitud de proclamas actualizada correctamente'
              : 'Solicitud de proclamas creada correctamente'
          );
          this.regresar();
        },
        error: (err) => {
        }
      });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/tramites/registros-solicitud-proclamas']);
  }
}
