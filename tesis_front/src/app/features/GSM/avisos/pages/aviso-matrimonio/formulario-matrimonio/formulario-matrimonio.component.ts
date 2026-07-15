import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { catchError, forkJoin, map, of } from 'rxjs';

import { AlertasService } from 'src/app/core/services/alertas.service';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';

import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';

import { AvisoService } from '../../../services/aviso.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { SacramentosService } from 'src/app/features/GSM/sacramentos/services/sacramentos.service';

type FeligresItem = Feligres & { nombreCompleto?: string };

@Component({
  selector: 'app-formulario-matrimonio',
  templateUrl: './formulario-matrimonio.component.html',
  styleUrls: ['./formulario-matrimonio.component.css']
})
export class FormularioMatrimonioComponent implements OnInit {

  idAviso!: number;
  loading = false;

  feligresFeligres: FeligresItem[] = [];
  feligresPareja: FeligresItem[] = [];

  ministrosFiltrados: (Ministro & { nombreCompleto?: string })[] = [];
  loadingMinistros = false;
  loadingFeligres = false;
  loadingPareja = false;

  mostrarFormulario = false;

  selectedFeligresId: number | null = null;

  parroquias: Parametros[] = [];

  tieneBautizo: boolean | null = null;
  tieneComunion: boolean | null = null;
  tieneConfirmacion: boolean | null = null;
  cumpleRequisitos: boolean | null = null;

  tieneBautizoPareja: boolean | null = null;
  tieneComunionPareja: boolean | null = null;
  tieneConfirmacionPareja: boolean | null = null;
  cumpleRequisitosPareja: boolean | null = null;

  formulario: FormGroup = this.fb.group({
    tipo_sacramento: ['Matrimonio'],
    fecha_aviso: ['', Validators.required],
    parroquia_destino: ['', Validators.required],

    persona_sacramento1: [null, Validators.required],
    persona_sacramento2: [null, Validators.required],

    vicario_parroquial: [''],
    vicario_episcopal: ['']
  });

  constructor(
    private fb: FormBuilder,
    private avisoService: AvisoService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private parametrosService: MantenimientoService,
    private sacramentosService: SacramentosService,
    private alertas: AlertasService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    this.idAviso = Number(this.route.snapshot.paramMap.get('id')) || 0;

    this.cargarParroquias();

    if (this.esEdicion()) {
      this.mostrarFormulario = true;
      this.cargarAvisoEdicion();
    }
  }

  esEdicion(): boolean {
    return !!this.idAviso;
  }

  private toNumber(v: any): number | null {
    if (v === null || v === undefined) return null;
    if (v && typeof v === 'object') v = (v as any).id;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  private nombreCompletoDePersona(p: any): string {
    return `${p?.nombres ?? ''} ${p?.apellidos ?? ''}`.trim();
  }

  private filtrarExcluir(list: any[], excluirId: any): any[] {
    const ex = this.toNumber(excluirId);
    if (!ex) return list ?? [];
    return (list ?? []).filter(x => (this.toNumber(x?.id) ?? null) !== ex);
  }

  private cargarParroquias(): void {
    this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 } as any).subscribe({
      next: (resp: any) => this.parroquias = resp?.data ?? resp ?? [],
      error: () => this.alertas.toast('error', 'No se pudieron cargar Parroquias')
    });
  }


  private sacramentoExistePorPersona$(
    tipo: 'Bautismo' | 'Comunion' | 'Confirmacion',
    personaId: number
  ) {
    if (!personaId) return of(false);

    return this.sacramentosService.listarSacramentos({
      tipo,
      personaId,
      page: 1,
      limit: 1
    } as any).pipe(
      map((resp: any) => (resp?.data ?? resp ?? []) as any[]),
      map((lista: any[]) => lista.length > 0),
      catchError(() => of(false))
    );
  }

  private evaluarRequisitosPersona(personaId: number, target: 'feligres' | 'pareja'): void {
    if (!personaId) {
      if (target === 'feligres') {
        this.tieneBautizo = this.tieneComunion = this.tieneConfirmacion = this.cumpleRequisitos = null;
      } else {
        this.tieneBautizoPareja = this.tieneComunionPareja = this.tieneConfirmacionPareja = this.cumpleRequisitosPareja = null;
      }
      return;
    }


    if (target === 'feligres') {
      this.tieneBautizo = null;
      this.tieneComunion = null;
      this.tieneConfirmacion = null;
      this.cumpleRequisitos = null;
    } else {
      this.tieneBautizoPareja = null;
      this.tieneComunionPareja = null;
      this.tieneConfirmacionPareja = null;
      this.cumpleRequisitosPareja = null;
    }

    forkJoin({
      b: this.sacramentoExistePorPersona$('Bautismo', personaId),
      c: this.sacramentoExistePorPersona$('Comunion', personaId),
      f: this.sacramentoExistePorPersona$('Confirmacion', personaId),
    }).subscribe(({ b, c, f }) => {
      const cumple = (b === true) && (c === true) && (f === true);

      if (target === 'feligres') {
        this.tieneBautizo = b;
        this.tieneComunion = c;
        this.tieneConfirmacion = f;
        this.cumpleRequisitos = cumple;
      } else {
        this.tieneBautizoPareja = b;
        this.tieneComunionPareja = c;
        this.tieneConfirmacionPareja = f;
        this.cumpleRequisitosPareja = cumple;
      }
    });
  }


  evaluarRequisitosPorFeligres(value: any): void {
    const id = this.toNumber(value);
    this.selectedFeligresId = id;

    if (!id) {
      this.tieneBautizo = null;
      this.tieneComunion = null;
      this.tieneConfirmacion = null;
      this.cumpleRequisitos = null;
      return;
    }

    this.evaluarRequisitosPersona(id, 'feligres');
  }



  buscarFeligres(term: string, target: 'feligres' | 'pareja'): void {
    const value = (term || '').trim();
    if (value.length < 3) {
      this.setTargetList(target, []);
      return;
    }

    this.setTargetLoading(target, true);

    this.feligresService.listarFeligres({ nombreCompleto: value, page: 1, limit: 50 } as any)
      .pipe(finalize(() => this.setTargetLoading(target, false)))
      .subscribe({
        next: (resp: any) => {
          const arr = resp?.data ?? resp ?? [];
          const data = (arr ?? []).map((f: any) => ({
            ...f,
            id: this.toNumber(f.id),
            nombreCompleto: this.nombreCompletoDePersona(f)
          }));

          if (target === 'feligres') {
            this.feligresFeligres = this.filtrarExcluir(data, this.formulario.get('persona_sacramento2')?.value);
            return;
          }
          if (target === 'pareja') {
            this.feligresPareja = this.filtrarExcluir(data, this.formulario.get('persona_sacramento1')?.value);
            return;
          }

          this.setTargetList(target, data);
        },
        error: () => this.setTargetList(target, [])
      });
  }

  // buscarMinistro(term: string): void {
  //   const value = (term || '').trim();
  //   if (value.length < 3) { this.ministrosFiltrados = []; return; }

  //   this.loadingMinistros = true;

  //   this.ministroService.listarMinistros({ nombreCompleto: value, page: 1, limit: 50 } as any)
  //     .pipe(finalize(() => this.loadingMinistros = false))
  //     .subscribe({
  //       next: (resp: any) => {
  //         const arr = resp?.data ?? resp ?? [];
  //         this.ministrosFiltrados = (arr ?? []).map((m: any) => ({
  //           ...m,
  //           id: this.toNumber(m.id),
  //           nombreCompleto: this.nombreCompletoDePersona(m)
  //         }));
  //       },
  //       error: () => this.ministrosFiltrados = []
  //     });
  // }

  private setTargetList(target: 'feligres' | 'pareja', data: FeligresItem[]): void {
    if (target === 'feligres') this.feligresFeligres = data;
    if (target === 'pareja') this.feligresPareja = data;
  }

  private setTargetLoading(target: 'feligres' | 'pareja', val: boolean): void {
    if (target === 'feligres') this.loadingFeligres = val;
    if (target === 'pareja') this.loadingPareja = val;
  }



  private precargarFeligresPorId(
    id: any,
    target: 'feligres' | 'pareja',
    controlName: 'persona_sacramento1' | 'persona_sacramento2'
  ): void {
    const numericId = this.toNumber(id);
    if (!numericId) return;

    this.feligresService.obtenerFeligresPorId(numericId).subscribe({
      next: (resp: any) => {
        const f = resp?.data ?? resp;
        const item: FeligresItem = {
          ...f,
          id: this.toNumber(f?.id),
          nombreCompleto: this.nombreCompletoDePersona(f)
        };

        const pushUnique = (arr: FeligresItem[]) => {
          const itemId = this.toNumber(item.id);
          if (itemId && !arr.some(x => (this.toNumber(x?.id) ?? null) === itemId)) arr.unshift(item);
          return [...arr];
        };

        if (target === 'feligres') this.feligresFeligres = pushUnique(this.feligresFeligres);
        if (target === 'pareja') this.feligresPareja = pushUnique(this.feligresPareja);

        this.formulario.get(controlName)?.setValue(item.id, { emitEvent: false });
      },
      error: () => { }
    });
  }

  // private precargarMinistroEdicion(id: number): void {
  //   if (this.ministrosFiltrados.some(x => (this.toNumber(x?.id) ?? null) === id)) {
  //     this.formulario.get('vicario_parroquial')?.setValue(id, { emitEvent: false });
  //     return;
  //   }

  //   this.loadingMinistros = true;

  //   this.ministroService.obtenerMinistroPorId(id)
  //     .pipe(finalize(() => this.loadingMinistros = false))
  //     .subscribe({
  //       next: (resp: any) => {
  //         const m = resp?.data ?? resp;
  //         const item = { ...m, id: this.toNumber(m?.id), nombreCompleto: this.nombreCompletoDePersona(m) };
  //         this.ministrosFiltrados = [item, ...this.ministrosFiltrados];

  //         this.formulario.get('vicario_parroquial')?.setValue(item.id, { emitEvent: false });
  //       },
  //       error: () => { }
  //     });
  // }


  confirmar(): void {
    const felId = this.toNumber(this.selectedFeligresId);
    const parejaId = this.toNumber(this.formulario.get('persona_sacramento2')?.value);

    if (!felId) { this.alertas.toast('warning', 'Seleccione un feligrés'); return; }
    // if (!parejaId) { this.alertas.toast('warning', 'Seleccione la pareja'); return; }
    // if (felId === parejaId) { this.alertas.toast('warning', 'Feligrés y pareja no pueden ser la misma persona'); return; }

    this.formulario.patchValue({
      persona_sacramento1: felId,
      persona_sacramento2: parejaId
    }, { emitEvent: false });

    this.precargarFeligresPorId(felId, 'feligres', 'persona_sacramento1');
    this.precargarFeligresPorId(parejaId, 'pareja', 'persona_sacramento2');

    this.evaluarRequisitosPersona(felId, 'feligres');
    //this.evaluarRequisitosPersona(parejaId, 'pareja');

    this.mostrarFormulario = true;
  }

  private dateToNoShift(dateStr: any): string {
    const d = String(dateStr || '').slice(0, 10);
    if (!d) return '';
    return `${d}T12:00:00`;
  }

  guardar(): void {
    if (this.loading) return;

    this.loading = true;

    const payload: any = {
      ...this.formulario.value,
      tipo_sacramento: 'Matrimonio',
      persona_sacramento1: this.toNumber(this.formulario.value.persona_sacramento1),
      persona_sacramento2: this.toNumber(this.formulario.value.persona_sacramento2),
      vicario_parroquial: this.formulario.value.vicario_parroquial,
      vicario_episcopal: this.formulario.value.vicario_episcopal,
    };

    payload.fecha_aviso = this.dateToNoShift(payload.fecha_aviso);

    const request$ = this.esEdicion()
      ? this.avisoService.actualizarAviso(this.idAviso, payload)
      : this.avisoService.crearAviso(payload);

    request$
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: () => {
          this.alertas.toast('success', this.esEdicion() ? 'Aviso actualizado' : 'Aviso creado');
          this.regresar();
        },
        error: (err) => console.error(err)
      });
  }

  private cargarAvisoEdicion(): void {
    this.avisoService.obtenerAvisoPorId(this.idAviso).subscribe({
      next: (resp: any) => {
        const data = resp?.data ?? resp;

        const patch = {
          tipo_sacramento: data.tipo_sacramento ?? 'Matrimonio',
          fecha_aviso: data.fecha_aviso ?? '',
          parroquia_destino: data.parroquia_destino ?? '',
          persona_sacramento1: this.toNumber(data.persona_sacramento1),
          persona_sacramento2: this.toNumber(data.persona_sacramento2),
          vicario_parroquial: data?.vicario_parroquial ?? '',
          vicario_episcopal: data?.vicario_episcopal ?? '',
        };

        this.formulario.patchValue(patch, { emitEvent: false });

        this.selectedFeligresId = patch.persona_sacramento1 ?? null;

        if (patch.persona_sacramento1) this.precargarFeligresPorId(patch.persona_sacramento1, 'feligres', 'persona_sacramento1');
        if (patch.persona_sacramento2) this.precargarFeligresPorId(patch.persona_sacramento2, 'pareja', 'persona_sacramento2');

        if (patch.persona_sacramento1) this.evaluarRequisitosPersona(patch.persona_sacramento1, 'feligres');
        if (patch.persona_sacramento2) this.evaluarRequisitosPersona(patch.persona_sacramento2, 'pareja');

        // const idMinistro = patch.vicario_parroquial ?? null;
        // if (idMinistro) this.precargarMinistroEdicion(idMinistro);
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar el aviso');
      }
    });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/avisos/registros-aviso-matrimonio']);
  }

  get f() { return this.formulario.controls; }
}
