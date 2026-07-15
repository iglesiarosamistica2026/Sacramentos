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

@Component({
  selector: 'app-formulario-confirmacion',
  templateUrl: './formulario-confirmacion.component.html',
  styleUrls: ['./formulario-confirmacion.component.css']
})
export class FormularioConfirmacionComponent implements OnInit {

  idAviso!: number;
  loading = false;

  parroquias: Parametros[] = [];

  mostrarFormulario = false;
  selectedFeligresId: number | null = null;

  tieneBautizo: boolean | null = null;
  tieneComunion: boolean | null = null;
  cumpleRequisitos: boolean | null = null;

  feligresReq: (Feligres & { nombreCompleto?: string })[] = [];
  feligresForm: (Feligres & { nombreCompleto?: string })[] = [];
  feligresPadre: (Feligres & { nombreCompleto?: string })[] = [];
  feligresMadre: (Feligres & { nombreCompleto?: string })[] = [];

  ministrosFiltrados: (Ministro & { nombreCompleto?: string })[] = [];
  loadingMinistros = false;

  loadingReq = false;
  loadingFeligres = false;
  loadingPadre = false;
  loadingMadre = false;

  formulario: FormGroup = this.fb.group({
    tipo_sacramento: ['Confirmacion'],
    fecha_aviso: ['', Validators.required],
    parroquia_destino: ['', Validators.required],

    persona_sacramento1: [null, Validators.required],
    padre1: [null],
    madre1: [null],

    persona_sacramento2: [null],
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

  cargarParroquias(): void {
    this.parametrosService
      .listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 } as any)
      .subscribe({
        next: (resp: any) => this.parroquias = resp?.data ?? resp ?? [],
        error: () => this.alertas.toast('error', 'No se pudieron cargar Parroquias')
      });
  }


  private sacramentoExistePorPersona$(tipo: 'Bautismo' | 'Comunion', personaId: number) {
    if (!personaId) return of(false);

    return this.sacramentosService.listarSacramentos({
      tipo,
      personaId,
      page: 1,
      limit: 1,
    } as any).pipe(
      map((resp: any) => (resp?.data ?? resp ?? []) as any[]),
      map((lista: any[]) => lista.length > 0),
      catchError(() => of(false))
    );
  }

  private evaluarRequisitosPorPersona(personaId: number): void {
    this.tieneBautizo = null;
    this.tieneComunion = null;
    this.cumpleRequisitos = null;

    forkJoin({
      bautizo: this.sacramentoExistePorPersona$('Bautismo', personaId),
      comunion: this.sacramentoExistePorPersona$('Comunion', personaId),
    }).subscribe(({ bautizo, comunion }) => {
      this.tieneBautizo = bautizo;
      this.tieneComunion = comunion;
      this.cumpleRequisitos = (bautizo === true) && (comunion === true);
    });
  }

  evaluarRequisitosPorFeligres(value: any): void {
    const id = this.toNumber(value);
    this.selectedFeligresId = id;

    if (!id) {
      this.tieneBautizo = null;
      this.tieneComunion = null;
      this.cumpleRequisitos = null;
      return;
    }

    this.evaluarRequisitosPorPersona(id);
  }



  buscarFeligres(term: string, target: 'req' | 'feligres' | 'padre' | 'madre'): void {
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

          if (target === 'padre') {
            this.feligresPadre = this.filtrarExcluir(data, this.formulario.get('persona_sacramento1')?.value);
            return;
          }
          if (target === 'madre') {
            this.feligresMadre = this.filtrarExcluir(data, this.formulario.get('persona_sacramento1')?.value);
            return;
          }

          this.setTargetList(target, data);
        },
        error: () => this.setTargetList(target, [])
      });
  }

  // buscarMinistro(term: string): void {
  //   const value = (term || '').trim();

  //   if (value.length < 3) {
  //     this.ministrosFiltrados = [];
  //     return;
  //   }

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

  private setTargetList(target: 'req' | 'feligres' | 'padre' | 'madre', data: any[]): void {
    if (target === 'req') this.feligresReq = data;
    if (target === 'feligres') this.feligresForm = data;
    if (target === 'padre') this.feligresPadre = data;
    if (target === 'madre') this.feligresMadre = data;
  }

  private setTargetLoading(target: 'req' | 'feligres' | 'padre' | 'madre', val: boolean): void {
    if (target === 'req') this.loadingReq = val;
    if (target === 'feligres') this.loadingFeligres = val;
    if (target === 'padre') this.loadingPadre = val;
    if (target === 'madre') this.loadingMadre = val;
  }



  private precargarFeligresPorId(
    items: { id: any, target: 'req' | 'feligres' | 'padre' | 'madre', control?: string }[]
  ): void {
    items.forEach(({ id, target, control }) => {
      const numericId = this.toNumber(id);
      if (!numericId) return;

      this.feligresService.obtenerFeligresPorId(numericId).subscribe({
        next: (resp: any) => {
          const f = resp?.data ?? resp;
          const item = {
            ...f,
            id: this.toNumber(f?.id),
            nombreCompleto: this.nombreCompletoDePersona(f),
          };

          const pushUnique = (arr: any[]) => {
            const itemId = this.toNumber(item.id);
            if (itemId && !arr.some(x => (this.toNumber(x?.id) ?? null) === itemId)) arr.unshift(item);
            return [...arr];
          };

          if (target === 'req') this.feligresReq = pushUnique(this.feligresReq);
          if (target === 'feligres') this.feligresForm = pushUnique(this.feligresForm);
          if (target === 'padre') this.feligresPadre = pushUnique(this.feligresPadre);
          if (target === 'madre') this.feligresMadre = pushUnique(this.feligresMadre);

          if (control) this.formulario.get(control)?.setValue(item.id, { emitEvent: false });
        },
        error: () => { }
      });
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
  //         const item = {
  //           ...m,
  //           id: this.toNumber(m?.id),
  //           nombreCompleto: this.nombreCompletoDePersona(m),
  //         };

  //         this.ministrosFiltrados = [item, ...this.ministrosFiltrados];
  //         this.formulario.get('vicario_parroquial')?.setValue(item.id, { emitEvent: false });
  //       },
  //       error: () => { }
  //     });
  // }



  confirmar(): void {
    const id = this.toNumber(this.selectedFeligresId);
    if (!id) {
      this.alertas.toast('warning', 'Seleccione un feligrés');
      return;
    }

    this.selectedFeligresId = id;


    this.evaluarRequisitosPorPersona(id);

    this.mostrarFormulario = true;

    this.formulario.patchValue({ persona_sacramento1: id }, { emitEvent: false });
    this.precargarFeligresPorId([{ id, target: 'feligres', control: 'persona_sacramento1' }]);
  }

  private dateToNoShift(dateStr: any): string {
    const d = String(dateStr || '').slice(0, 10);
    if (!d) return '';
    return `${d}T12:00:00`;
  }

  guardar(): void {
    if (this.loading) return;

    // if (this.cumpleRequisitos === false) { this.alertas.toast('warning', 'El feligrés debe tener Bautismo y Comunión'); return; }

    this.loading = true;

    const payload: any = {
      ...this.formulario.value,
      tipo_sacramento: 'Confirmacion',
      persona_sacramento1: this.toNumber(this.formulario.value.persona_sacramento1),
      padre1: this.toNumber(this.formulario.value.padre1),
      madre1: this.toNumber(this.formulario.value.madre1),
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

  regresar(): void {
    this.router.navigate(['/sacramentos/avisos/registros-aviso-confirmacion']);
  }

  private cargarAvisoEdicion(): void {
    this.avisoService.obtenerAvisoPorId(this.idAviso).subscribe({
      next: (resp: any) => {
        const data = resp?.data ?? resp;

        const patch = {
          ...data,
          persona_sacramento1: this.toNumber(data.persona_sacramento1),
          padre1: this.toNumber(data.padre1),
          madre1: this.toNumber(data.madre1),
          vicario_parroquial: data?.vicario_parroquial ?? '',
          vicario_episcopal: data?.vicario_episcopal ?? '',
        };

        this.formulario.patchValue(patch, { emitEvent: false });
        this.selectedFeligresId = patch.persona_sacramento1 ?? null;

        this.precargarFeligresPorId([
          { id: patch.persona_sacramento1, target: 'req' },
          { id: patch.persona_sacramento1, target: 'feligres', control: 'persona_sacramento1' },
          { id: patch.padre1, target: 'padre', control: 'padre1' },
          { id: patch.madre1, target: 'madre', control: 'madre1' },
        ]);

        if (this.selectedFeligresId) {
          this.evaluarRequisitosPorPersona(this.selectedFeligresId);
        } else {
          this.tieneBautizo = null;
          this.tieneComunion = null;
          this.cumpleRequisitos = null;
        }

        // const idMinistro = patch.vicario_parroquial ?? null;
        // if (idMinistro) this.precargarMinistroEdicion(idMinistro);
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar el aviso');
      }
    });
  }

  get f() { return this.formulario.controls; }
}
