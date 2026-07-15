import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { AlertasService } from 'src/app/core/services/alertas.service';
import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { PermisosService } from '../../../services/permisos.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { SacramentosService } from 'src/app/features/GSM/sacramentos/services/sacramentos.service';

@Component({
  selector: 'app-formulario-permisos-comunion',
  templateUrl: './formulario-permisos-comunion.component.html',
  styleUrls: ['./formulario-permisos-comunion.component.css']
})
export class FormularioPermisosComunionComponent implements OnInit {

  idPermiso!: number;

  ministros: (Ministro & { nombreCompleto?: string })[] = [];
  parroquias: Parametros[] = [];

  selectedFeligresId: number | null = null;

  feligresSeleccion: (Feligres & { nombreCompleto?: string })[] = [];
  loadingSeleccion = false;

  feligresFeligres: (Feligres & { nombreCompleto?: string })[] = [];
  feligresPadre: (Feligres & { nombreCompleto?: string })[] = [];
  feligresMadre: (Feligres & { nombreCompleto?: string })[] = [];

  ministrosFiltrados: (Ministro & { nombreCompleto?: string })[] = [];
  loadingMinistros = false;

  loadingFeligres = false;
  loadingPadre = false;
  loadingMadre = false;

  mostrarFormulario = false;

  cumpleRegistroBautizo: boolean | null = null;
  cumpleRequisitos: boolean | null = null;

  loading = false;

  formularioPermisoComunion: FormGroup = this.fb.group({
    tipo_sacramento: ['Comunión'],
    fecha_permiso: [''],

    parroquia_destino: [''],
    parroco_destino: [null],

    persona_sacramento1: [null],
    padre1: [null],
    madre1: [null],

    persona_sacramento2: [null],
    observacion: [''],

    vicario_parroquial: [''],
    vicario_episcopal: ['']
  });

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private permisosService: PermisosService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private parametrosService: MantenimientoService,
    private sacramentosService: SacramentosService,
    private alertas: AlertasService,
  ) { }

  ngOnInit(): void {
    this.idPermiso = Number(this.route.snapshot.paramMap.get('id')) || 0;

    this.cargarCombos();

    if (this.esEdicion()) {
      this.mostrarFormulario = true;
      this.cargarPermiso(this.idPermiso);
    }
  }

  esEdicion(): boolean {
    return !!this.idPermiso;
  }

  private toNumber(v: any): number {
    if (v === null || v === undefined) return 0;
    if (v && typeof v === 'object') v = (v as any).id;
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  private normalizeFeligres(f: any) {
    return {
      ...f,
      id: this.toNumber(f?.id),
      nombreCompleto: `${f?.nombres ?? ''} ${f?.apellidos ?? ''}`.trim()
    };
  }

  private cargarCombos(): void {
    forkJoin({
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 } as any),
    }).subscribe({
      next: ({ parroquiasResp }) => this.parroquias = parroquiasResp?.data ?? parroquiasResp ?? [],
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron cargar Parroquias');
        this.parroquias = [];
      }
    });
  }


  buscarFeligres(term: string, target: 'seleccion' | 'feligres' | 'padre' | 'madre'): void {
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
          const lista = resp?.data ?? resp ?? [];
          const data = (lista ?? []).map((r: any) => this.normalizeFeligres(r));
          this.setTargetList(target, data);
        },
        error: () => this.setTargetList(target, [])
      });
  }

  buscarMinistro(term: string) {
    const value = (term || '').trim();

    if (value.length < 3) {
      this.ministrosFiltrados = [];
      return;
    }

    this.loadingMinistros = true;

    this.ministroService.listarMinistros({ nombreCompleto: value, page: 1, limit: 50 } as any)
      .pipe(finalize(() => this.loadingMinistros = false))
      .subscribe({
        next: (resp: any) => {
          const lista = resp?.data ?? resp ?? [];
          this.ministrosFiltrados = (lista ?? []).map((m: any) => ({
            ...m,
            id: this.toNumber(m?.id),
            nombreCompleto: `${m?.nombres ?? ''} ${m?.apellidos ?? ''}`.trim()
          }));
        },
        error: () => this.ministrosFiltrados = []
      });
  }

  private setTargetList(target: 'seleccion' | 'feligres' | 'padre' | 'madre', data: any[]): void {
    if (target === 'seleccion') this.feligresSeleccion = data;
    if (target === 'feligres') this.feligresFeligres = data;
    if (target === 'padre') this.feligresPadre = data;
    if (target === 'madre') this.feligresMadre = data;
  }

  private setTargetLoading(target: 'seleccion' | 'feligres' | 'padre' | 'madre', val: boolean): void {
    if (target === 'seleccion') this.loadingSeleccion = val;
    if (target === 'feligres') this.loadingFeligres = val;
    if (target === 'padre') this.loadingPadre = val;
    if (target === 'madre') this.loadingMadre = val;
  }

  private precargarPorId(items: { id: any, target: 'seleccion' | 'feligres' | 'padre' | 'madre', control?: string }[]) {
    items.forEach(({ id, target, control }) => {
      const numericId = this.toNumber(id);
      if (!numericId) return;

      this.feligresService.obtenerFeligresPorId(numericId).subscribe({
        next: (resp: any) => {
          const f = resp?.data ?? resp;
          const item = this.normalizeFeligres(f);

          const pushUnique = (arr: any[]) => {
            if (!arr.some(x => this.toNumber(x.id) === item.id)) arr.unshift(item);
            return [...arr];
          };

          if (target === 'seleccion') this.feligresSeleccion = pushUnique(this.feligresSeleccion);
          if (target === 'feligres') this.feligresFeligres = pushUnique(this.feligresFeligres);
          if (target === 'padre') this.feligresPadre = pushUnique(this.feligresPadre);
          if (target === 'madre') this.feligresMadre = pushUnique(this.feligresMadre);

          if (control) this.formularioPermisoComunion.get(control)?.setValue(item.id, { emitEvent: false });
        },
        error: () => { }
      });
    });
  }

  precargarMinistroEdicion(id: number) {
    if (this.ministrosFiltrados.some(x => this.toNumber((x as any).id) === id)) {
      this.formularioPermisoComunion.get('parroco_destino')?.setValue(id, { emitEvent: false });
      return;
    }

    this.loadingMinistros = true;

    this.ministroService.obtenerMinistroPorId(id)
      .pipe(finalize(() => this.loadingMinistros = false))
      .subscribe({
        next: (resp: any) => {
          const m = resp?.data ?? resp;
          const item = {
            ...m,
            id: this.toNumber(m?.id),
            nombreCompleto: `${m?.nombres ?? ''} ${m?.apellidos ?? ''}`.trim()
          };

          this.ministrosFiltrados = [item, ...this.ministrosFiltrados];
          this.formularioPermisoComunion.get('parroco_destino')?.setValue(item.id, { emitEvent: false });
        },
        error: () => { }
      });
  }


  private bautismoExistePorPersona$(personaId: number) {
    if (!personaId) return of(false);

    return this.sacramentosService.listarSacramentos({
      tipo: 'Bautismo',
      personaId,
      page: 1,
      limit: 1
    } as any).pipe(
      map((resp: any) => (resp?.data ?? resp ?? []) as any[]),
      map((lista: any[]) => lista.length > 0),
      catchError(() => of(false))
    );
  }

  evaluarBautizoPorFeligres(id: any): void {
    const feligresId = this.toNumber(id);

    if (!feligresId) {
      this.cumpleRegistroBautizo = null;
      this.cumpleRequisitos = null;
      return;
    }

    this.cumpleRegistroBautizo = null;
    this.cumpleRequisitos = null;

    this.bautismoExistePorPersona$(feligresId).subscribe((existe) => {
      this.cumpleRegistroBautizo = existe;
      this.cumpleRequisitos = existe;
    });
  }


  confirmar(): void {
    const id = this.toNumber(this.selectedFeligresId);
    if (!id) {
      this.alertas.toast('warning', 'Seleccione un feligrés');
      return;
    }

    this.evaluarBautizoPorFeligres(id);

    this.formularioPermisoComunion.patchValue({ persona_sacramento1: id }, { emitEvent: false });
    this.precargarPorId([{ id, target: 'feligres', control: 'persona_sacramento1' }]);

    this.mostrarFormulario = true;
  }

  cargarPermiso(id: number): void {
    this.permisosService.obtenerPermisoPorId(id).subscribe({
      next: (resp: any) => {
        const data = resp?.data ?? resp;

        const patch = {
          ...data,
          tipo_sacramento: data.tipo_sacramento ?? 'Comunión',
          parroco_destino: this.toNumber(data.parroco_destino) || null,
          persona_sacramento1: this.toNumber(data.persona_sacramento1) || null,
          padre1: this.toNumber(data.padre1) || null,
          madre1: this.toNumber(data.madre1) || null,
          persona_sacramento2: this.toNumber(data.persona_sacramento2) || null,
          vicario_parroquial: data.vicario_parroquial,
          vicario_episcopal: data.vicario_episcopal
        };

        this.formularioPermisoComunion.patchValue(patch, { emitEvent: false });

        this.precargarPorId([
          { id: patch.persona_sacramento1, target: 'feligres', control: 'persona_sacramento1' },
          { id: patch.padre1, target: 'padre', control: 'padre1' },
          { id: patch.madre1, target: 'madre', control: 'madre1' },
        ]);

        this.selectedFeligresId = patch.persona_sacramento1 ?? null;

        if (patch.persona_sacramento1) this.evaluarBautizoPorFeligres(patch.persona_sacramento1);
        else {
          this.cumpleRegistroBautizo = null;
          this.cumpleRequisitos = null;
        }

        const idMinistro = this.toNumber(patch.parroco_destino);
        if (idMinistro) this.precargarMinistroEdicion(idMinistro);
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar el permiso de comunión');
      }
    });
  }

  private dateToNoShift(dateStr: any): string {
    const d = String(dateStr || '').slice(0, 10);
    if (!d) return '';
    return `${d}T12:00:00`;
  }

  guardar(): void {
    if (this.loading) return;
    this.loading = true;

    const raw = this.formularioPermisoComunion.value;

    const payload: any = {
      ...raw,
      tipo_sacramento: 'Comunión',
      parroco_destino: raw.parroco_destino ? this.toNumber(raw.parroco_destino) : null,
      persona_sacramento1: raw.persona_sacramento1 ? this.toNumber(raw.persona_sacramento1) : null,
      padre1: raw.padre1 ? this.toNumber(raw.padre1) : null,
      madre1: raw.madre1 ? this.toNumber(raw.madre1) : null,
      persona_sacramento2: raw.persona_sacramento2 ? this.toNumber(raw.persona_sacramento2) : null,
      vicario_parroquial: raw.vicario_parroquial,
      vicario_episcopal: raw.vicario_episcopal
    };

    payload.fecha_permiso = this.dateToNoShift(payload.fecha_permiso);

    const req$ = this.esEdicion()
      ? this.permisosService.actualizarPermiso(this.idPermiso, payload)
      : this.permisosService.crearPermiso(payload);

    req$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast(
            'success',
            this.esEdicion()
              ? 'Permiso de comunión actualizado correctamente'
              : 'Permiso de comunión creado correctamente'
          );
          this.regresar();
        },
        error: (err) => {
          console.error(err);
        }
      });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/permisos/registros-permiso-comunion']);
  }
}
