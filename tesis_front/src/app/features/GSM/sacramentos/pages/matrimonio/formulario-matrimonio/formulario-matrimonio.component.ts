import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, finalize, forkJoin, map, of } from 'rxjs';

import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { SacramentosService } from '../../../services/sacramentos.service';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';

@Component({
  selector: 'app-formulario-matrimonio',
  templateUrl: './formulario-matrimonio.component.html',
  styleUrls: ['./formulario-matrimonio.component.css']
})
export class FormularioMatrimonioComponent implements OnInit {

  parroquias: Parametros[] = [];
  ciudades: Parametros[] = [];
  provincias: Parametros[] = [];

  ministros: (Ministro & { nombreCompleto?: string })[] = [];
  ministrosFiltrados: (Ministro & { nombreCompleto?: string })[] = [];
  loadingMinistros = false;

  selectedNovioId: number | null = null;
  selectedNoviaId: number | null = null;
  selectedLugarId: string | null = null;


  novioBusqueda: (Feligres & { nombreCompleto?: string })[] = [];
  noviaBusqueda: (Feligres & { nombreCompleto?: string })[] = [];
  loadingNovioReq = false;
  loadingNoviaReq = false;


  tieneBautizoNovio: boolean | null = null;
  tieneComunionNovio: boolean | null = null;
  tieneConfirmacionNovio: boolean | null = null;

  tieneBautizoNovia: boolean | null = null;
  tieneComunionNovia: boolean | null = null;
  tieneConfirmacionNovia: boolean | null = null;

  mostrarFormulario = false;
  idMatrimonio!: number;
  loading = false;


  feligresNovio: any[] = [];
  feligresNovia: any[] = [];
  feligresPadres: any[] = [];
  feligresTestigos: any[] = [];
  feligresPadrinos: any[] = [];
  feligresMadrinas: any[] = [];

  loadingFormNovio = false;
  loadingFormNovia = false;
  loadingPadres = false;
  loadingTestigos = false;
  loadingPadrinos = false;
  loadingMadrinas = false;

  formularioMatrimonio: FormGroup = this.fb.group({
    tipo_sacramento: ['Matrimonio'],
    fecha_sacramento: [''],
    lugar_sacramento: [''],
    ministro_sacramento: [null],
    ciudad_sacramento: [''],
    provincia_sacramento: [''],

    persona_sacramento1: [null],
    bautizado: [''],
    padre1: [null],
    madre1: [null],

    persona_sacramento2: [null],
    bautizado2: [''],
    padre2: [null],
    madre2: [null],

    testigo1: [null],
    testigo2: [null],
    padrino1: [null],
    padrino2: [null],
    madrina1: [null],
    madrina2: [null],

    anio: [''],
    tomo: [''],
    pagina: [null],
    acta: [''],
    numero: [null],
    lugar_reg_civil: [''],
    tomo_p: [''],
    pagina_p: [''],
    detalle_nm: [''],
    fecha_nm: [''],
    lugar_nm: [''],
    vicario_episcopal: [''],
    vicario_parroquial: [''],
  });

  constructor(
    private fb: FormBuilder,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private sacramentosService: SacramentosService,
    private parametrosService: MantenimientoService,
    private alertas: AlertasService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    this.idMatrimonio = Number(this.route.snapshot.paramMap.get('id')) || 0;

    this.cargarCombos();
    this.cargarMinistros();

    this.formularioMatrimonio.get('persona_sacramento1')?.valueChanges.subscribe(id => {
      this.actualizarBautizadoEn('novio', id);
    });

    this.formularioMatrimonio.get('persona_sacramento2')?.valueChanges.subscribe(id => {
      this.actualizarBautizadoEn('novia', id);
    });

    if (this.esEdicion()) {
      this.mostrarFormulario = true;
      this.cargarDatosEdicion();
    }
  }

  esEdicion(): boolean {
    return !!this.idMatrimonio;
  }

  private toNumber(v: any): number | null {
    if (v === null || v === undefined) return null;
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  private nombreCompletoDePersona(p: any): string {
    return `${p?.nombres ?? ''} ${p?.apellidos ?? ''}`.trim();
  }

  private filtrarExcluir(list: any[], excluirId: number | null): any[] {
    const ex = excluirId ?? null;
    if (!ex) return list ?? [];
    return (list ?? []).filter(x => (this.toNumber(x?.id) ?? null) !== ex);
  }

  private getDescripcionParroquia(codigo: string | null): string {
    if (!codigo) return '';
    const p = this.parroquias.find(x => String(x.codigo) === String(codigo));
    return p ? p.descripcion : String(codigo);
  }

  private cargarCombos(): void {
    forkJoin({
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 } as any),
      ciudadesResp: this.parametrosService.listarParametros({ tipos: 'Cantones', page: 1, limit: 2000 } as any),
      provinciasResp: this.parametrosService.listarParametros({ tipos: 'Provincias', page: 1, limit: 2000 } as any),
    }).subscribe({
      next: ({ parroquiasResp, ciudadesResp, provinciasResp }) => {
        this.parroquias = parroquiasResp?.data ?? parroquiasResp ?? [];
        this.ciudades = ciudadesResp?.data ?? ciudadesResp ?? [];
        this.provincias = provinciasResp?.data ?? provinciasResp ?? [];
      },
      error: () => this.alertas.toast('error', 'No se pudieron cargar Parroquias/Ciudades/Provincias')
    });
  }

  private cargarMinistros(): void {
    this.ministroService.listarMinistros({ page: 1, limit: 50000 } as any).subscribe({
      next: (resp: any) => {
        const list = resp?.data ?? resp ?? [];
        this.ministros = (list ?? []).map((m: any) => ({
          ...m,
          id: this.toNumber(m.id),
          nombreCompleto: this.nombreCompletoDePersona(m)
        }));
      },
      error: () => { this.ministros = []; }
    });
  }

  private getSacramentoPorPersona$(
    tipo: 'Bautismo' | 'Comunion' | 'Confirmacion',
    personaId: number
  ) {
    if (!personaId) return of(null);

    return this.sacramentosService.listarSacramentos({
      tipo,
      personaId,
      page: 1,
      limit: 1
    } as any).pipe(
      map((resp: any) => (resp?.data ?? resp ?? []) as any[]),
      map((lista: any[]) => (lista.length ? lista[0] : null)),
      catchError(() => of(null))
    );
  }

  private evaluarRequisitosPersona(personaId: number, target: 'novio' | 'novia'): void {
    const set = (k: 'b' | 'c' | 'f', v: boolean | null) => {
      if (target === 'novio') {
        if (k === 'b') this.tieneBautizoNovio = v;
        if (k === 'c') this.tieneComunionNovio = v;
        if (k === 'f') this.tieneConfirmacionNovio = v;
      } else {
        if (k === 'b') this.tieneBautizoNovia = v;
        if (k === 'c') this.tieneComunionNovia = v;
        if (k === 'f') this.tieneConfirmacionNovia = v;
      }
    };

    set('b', null); set('c', null); set('f', null);

    forkJoin({
      baut: this.getSacramentoPorPersona$('Bautismo', personaId),
      comu: this.getSacramentoPorPersona$('Comunion', personaId),
      conf: this.getSacramentoPorPersona$('Confirmacion', personaId),
    }).subscribe(({ baut, comu, conf }) => {
      set('b', !!baut);
      set('c', !!comu);
      set('f', !!conf);
    });
  }

  private actualizarBautizadoEn(target: 'novio' | 'novia', rawId: any): void {
    const id = this.toNumber(rawId);

    if (!id) {
      this.formularioMatrimonio.patchValue(
        target === 'novio' ? { bautizado: '' } : { bautizado2: '' },
        { emitEvent: false }
      );
      return;
    }

    this.getSacramentoPorPersona$('Bautismo', id).subscribe((row) => {
      const parroquia = row ? this.getDescripcionParroquia(row?.lugar_sacramento ?? null) : '';
      this.formularioMatrimonio.patchValue(
        target === 'novio' ? { bautizado: parroquia } : { bautizado2: parroquia },
        { emitEvent: false }
      );
    });
  }

  onSeleccionarNovio(id: number | null): void {
    this.selectedNovioId = this.toNumber(id);

    if (!this.selectedNovioId) {
      this.tieneBautizoNovio = null;
      this.tieneComunionNovio = null;
      this.tieneConfirmacionNovio = null;
      return;
    }


    if (this.selectedNovioId === this.selectedNoviaId) {
      this.selectedNoviaId = null;
      this.tieneBautizoNovia = null;
      this.tieneComunionNovia = null;
      this.tieneConfirmacionNovia = null;
      this.noviaBusqueda = this.filtrarExcluir(this.noviaBusqueda, this.selectedNovioId);
    }

    this.novioBusqueda = this.filtrarExcluir(this.novioBusqueda, this.selectedNoviaId);
    this.evaluarRequisitosPersona(this.selectedNovioId, 'novio');
  }

  onSeleccionarNovia(id: number | null): void {
    this.selectedNoviaId = this.toNumber(id);

    if (!this.selectedNoviaId) {
      this.tieneBautizoNovia = null;
      this.tieneComunionNovia = null;
      this.tieneConfirmacionNovia = null;
      return;
    }

    if (this.selectedNoviaId === this.selectedNovioId) {
      this.selectedNovioId = null;
      this.tieneBautizoNovio = null;
      this.tieneComunionNovio = null;
      this.tieneConfirmacionNovio = null;
      this.novioBusqueda = this.filtrarExcluir(this.novioBusqueda, this.selectedNoviaId);
    }

    this.noviaBusqueda = this.filtrarExcluir(this.noviaBusqueda, this.selectedNovioId);
    this.evaluarRequisitosPersona(this.selectedNoviaId, 'novia');
  }

  buscarFeligres(
    term: string,
    target: 'novioReq' | 'noviaReq' | 'novio' | 'novia' | 'padres' | 'testigos' | 'padrinos' | 'madrinas'
  ): void {
    const value = (term || '').trim();

    if (value.length < 3) {
      if (target === 'novioReq') this.novioBusqueda = [];
      else if (target === 'noviaReq') this.noviaBusqueda = [];
      else this.setTargetList(target, []);
      return;
    }

    this.setTargetLoading(target, true);

    this.feligresService.listarFeligres({ nombreCompleto: value, page: 1, limit: 50 } as any)
      .pipe(finalize(() => this.setTargetLoading(target, false)))
      .subscribe({
        next: (resp: any) => {
          const list = resp?.data ?? resp ?? [];
          const data = (list ?? []).map((f: any) => ({
            ...f,
            id: this.toNumber(f.id),
            nombreCompleto: this.nombreCompletoDePersona(f)
          }));

          if (target === 'novioReq') { this.novioBusqueda = this.filtrarExcluir(data, this.selectedNoviaId); return; }
          if (target === 'noviaReq') { this.noviaBusqueda = this.filtrarExcluir(data, this.selectedNovioId); return; }

          if (target === 'novio') {
            this.feligresNovio = this.filtrarExcluir(
              data,
              this.toNumber(this.formularioMatrimonio.get('persona_sacramento2')?.value)
            );
            return;
          }

          if (target === 'novia') {
            this.feligresNovia = this.filtrarExcluir(
              data,
              this.toNumber(this.formularioMatrimonio.get('persona_sacramento1')?.value)
            );
            return;
          }

          this.setTargetList(target, data);
        },
        error: () => {
          if (target === 'novioReq') this.novioBusqueda = [];
          else if (target === 'noviaReq') this.noviaBusqueda = [];
          else this.setTargetList(target, []);
        }
      });
  }

  buscarMinistro(term: string): void {
    const value = (term || '').trim();
    if (value.length < 3) { this.ministrosFiltrados = []; return; }

    this.loadingMinistros = true;

    this.ministroService.listarMinistros({ nombreCompleto: value, page: 1, limit: 50 } as any)
      .pipe(finalize(() => this.loadingMinistros = false))
      .subscribe({
        next: (resp: any) => {
          const list = resp?.data ?? resp ?? [];
          this.ministrosFiltrados = (list ?? []).map((m: any) => ({
            ...m,
            id: this.toNumber(m.id),
            nombreCompleto: this.nombreCompletoDePersona(m)
          }));
        },
        error: () => this.ministrosFiltrados = []
      });
  }

  private setTargetList(target: any, data: any[]) {
    if (target === 'novio') this.feligresNovio = data;
    if (target === 'novia') this.feligresNovia = data;
    if (target === 'padres') this.feligresPadres = data;
    if (target === 'testigos') this.feligresTestigos = data;
    if (target === 'padrinos') this.feligresPadrinos = data;
    if (target === 'madrinas') this.feligresMadrinas = data;
  }

  private setTargetLoading(target: any, val: boolean) {
    if (target === 'novioReq') this.loadingNovioReq = val;
    if (target === 'noviaReq') this.loadingNoviaReq = val;

    if (target === 'novio') this.loadingFormNovio = val;
    if (target === 'novia') this.loadingFormNovia = val;
    if (target === 'padres') this.loadingPadres = val;
    if (target === 'testigos') this.loadingTestigos = val;
    if (target === 'padrinos') this.loadingPadrinos = val;
    if (target === 'madrinas') this.loadingMadrinas = val;
  }

  private precargarPorId(
    items: { id: any, target: 'novio' | 'novia' | 'padres' | 'testigos' | 'padrinos' | 'madrinas', control: string }[]
  ): void {
    items.forEach(({ id, target, control }) => {
      const numericId = this.toNumber(id);
      if (!numericId) return;

      this.feligresService.obtenerFeligresPorId(numericId).subscribe({
        next: (resp: any) => {
          const f = resp?.data ?? resp;
          const item = { ...f, id: this.toNumber(f.id), nombreCompleto: this.nombreCompletoDePersona(f) };

          const pushUnique = (arr: any[]) => {
            const itemId = this.toNumber(item.id);
            if (itemId && !arr.some(x => (this.toNumber(x?.id) ?? null) === itemId)) arr.unshift(item);
            return [...arr];
          };

          if (target === 'novio') this.feligresNovio = pushUnique(this.feligresNovio);
          if (target === 'novia') this.feligresNovia = pushUnique(this.feligresNovia);
          if (target === 'padres') this.feligresPadres = pushUnique(this.feligresPadres);
          if (target === 'testigos') this.feligresTestigos = pushUnique(this.feligresTestigos);
          if (target === 'padrinos') this.feligresPadrinos = pushUnique(this.feligresPadrinos);
          if (target === 'madrinas') this.feligresMadrinas = pushUnique(this.feligresMadrinas);

          this.formularioMatrimonio.get(control)?.setValue(item.id, { emitEvent: false });
        },
        error: () => { }
      });
    });
  }

  confirmar(): void {
    const novioId = this.selectedNovioId;
    const noviaId = this.selectedNoviaId;

    if (!novioId) { this.alertas.toast('warning', 'Seleccione el novio'); return; }
    if (!noviaId) { this.alertas.toast('warning', 'Seleccione la novia'); return; }
    if (novioId === noviaId) { this.alertas.toast('warning', 'Novio y novia no pueden ser la misma persona'); return; }
    if (!this.selectedLugarId) { this.alertas.toast('warning', 'Seleccione el lugar de matrimonio'); return; }

    this.formularioMatrimonio.patchValue({
      persona_sacramento1: novioId,
      persona_sacramento2: noviaId,
      lugar_sacramento: this.selectedLugarId,
    }, { emitEvent: false });

    this.precargarPorId([
      { id: novioId, target: 'novio', control: 'persona_sacramento1' },
      { id: noviaId, target: 'novia', control: 'persona_sacramento2' },
    ]);

    this.actualizarBautizadoEn('novio', novioId);
    this.actualizarBautizadoEn('novia', noviaId);

    this.evaluarRequisitosPersona(novioId, 'novio');
    this.evaluarRequisitosPersona(noviaId, 'novia');

    this.mostrarFormulario = true;
  }

  private cargarDatosEdicion(): void {
    this.sacramentosService.obtenerSacramentoPorId(this.idMatrimonio).subscribe({
      next: (resp: any) => {
        const data = resp?.data ?? resp;

        const patch = {
          ...data,
          persona_sacramento1: this.toNumber(data.persona_sacramento1),
          persona_sacramento2: this.toNumber(data.persona_sacramento2),
          padre1: this.toNumber(data.padre1),
          madre1: this.toNumber(data.madre1),
          padre2: this.toNumber(data.padre2),
          madre2: this.toNumber(data.madre2),
          testigo1: this.toNumber(data.testigo1),
          testigo2: this.toNumber(data.testigo2),
          padrino1: this.toNumber(data.padrino1),
          padrino2: this.toNumber(data.padrino2),
          madrina1: this.toNumber(data.madrina1),
          madrina2: this.toNumber(data.madrina2),
          ministro_sacramento: this.toNumber(data.ministro_sacramento),
          tomo_p: data?.tomo_p ?? '',
          pagina_p: data?.pagina_p ?? '',
          detalle_nm: data?.detalle_nm ?? '',
          fecha_nm: data?.fecha_nm ?? '',
          lugar_nm: data?.lugar_nm ?? '',
          vicario_episcopal: data?.vicario_episcopal ?? '',
          vicario_parroquial: data?.vicario_parroquial ?? '',
        };

        this.formularioMatrimonio.patchValue(patch, { emitEvent: false });

        this.selectedNovioId = patch.persona_sacramento1 ?? null;
        this.selectedNoviaId = patch.persona_sacramento2 ?? null;
        this.selectedLugarId = data?.lugar_sacramento ?? null;

        this.precargarPorId([
          { id: patch.persona_sacramento1, target: 'novio', control: 'persona_sacramento1' },
          { id: patch.persona_sacramento2, target: 'novia', control: 'persona_sacramento2' },

          { id: patch.padre1, target: 'padres', control: 'padre1' },
          { id: patch.madre1, target: 'padres', control: 'madre1' },
          { id: patch.padre2, target: 'padres', control: 'padre2' },
          { id: patch.madre2, target: 'padres', control: 'madre2' },

          { id: patch.testigo1, target: 'testigos', control: 'testigo1' },
          { id: patch.testigo2, target: 'testigos', control: 'testigo2' },

          { id: patch.padrino1, target: 'padrinos', control: 'padrino1' },
          { id: patch.padrino2, target: 'padrinos', control: 'padrino2' },

          { id: patch.madrina1, target: 'madrinas', control: 'madrina1' },
          { id: patch.madrina2, target: 'madrinas', control: 'madrina2' },
        ]);

        if (this.selectedNovioId) {
          this.evaluarRequisitosPersona(this.selectedNovioId, 'novio');
          this.actualizarBautizadoEn('novio', this.selectedNovioId);
        } else {
          this.tieneBautizoNovio = this.tieneComunionNovio = this.tieneConfirmacionNovio = null;
        }

        if (this.selectedNoviaId) {
          this.evaluarRequisitosPersona(this.selectedNoviaId, 'novia');
          this.actualizarBautizadoEn('novia', this.selectedNoviaId);
        } else {
          this.tieneBautizoNovia = this.tieneComunionNovia = this.tieneConfirmacionNovia = null;
        }

        const idMinistro = patch.ministro_sacramento ?? null;
        if (idMinistro) this.precargarMinistroEdicion(idMinistro);
      },
      error: () => this.alertas.toast('error', 'No se pudo cargar el matrimonio')
    });
  }

  precargarMinistroEdicion(id: number): void {
    if (this.ministrosFiltrados.some(x => (this.toNumber(x?.id) ?? null) === id)) {
      this.formularioMatrimonio.get('ministro_sacramento')?.setValue(id, { emitEvent: false });
      return;
    }

    this.loadingMinistros = true;

    this.ministroService.obtenerMinistroPorId(id)
      .pipe(finalize(() => this.loadingMinistros = false))
      .subscribe({
        next: (resp: any) => {
          const m = resp?.data ?? resp;
          const item = { ...m, id: this.toNumber(m.id), nombreCompleto: this.nombreCompletoDePersona(m) };
          this.ministrosFiltrados = [item, ...this.ministrosFiltrados];
          this.formularioMatrimonio.get('ministro_sacramento')?.setValue(item.id, { emitEvent: false });
        },
        error: () => { }
      });
  }

  private emptyToNull(v: any) {
    if (v === undefined) return null;
    if (v === null) return null;
    if (typeof v === 'string' && v.trim() === '') return null;
    return v;
  }

  agregar(): void {
    if (this.loading) return;
    this.loading = true;

    const raw = this.formularioMatrimonio.getRawValue();

    const payload: any = {
      ...raw,
      tipo_sacramento: 'Matrimonio',
      detalle_nm: this.emptyToNull(raw.detalle_nm),
      fecha_nm: this.emptyToNull(raw.fecha_nm),
      lugar_nm: this.emptyToNull(raw.lugar_nm),
      vicario_parroquial: this.emptyToNull(raw.vicario_parroquial),
      vicario_episcopal: this.emptyToNull(raw.vicario_episcopal),
      tomo_p: this.emptyToNull(raw.tomo_p),
      pagina_p: this.emptyToNull(raw.pagina_p),
    };

    delete payload.bautizado;
    delete payload.bautizado2;

    payload.pagina = this.emptyToNull(raw.pagina);
    payload.numero = this.emptyToNull(raw.numero);

    const req$ = this.esEdicion()
      ? this.sacramentosService.actualizarSacramento(this.idMatrimonio, payload)
      : this.sacramentosService.crearSacramento(payload);

    req$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast(
            'success',
            this.esEdicion()
              ? 'Registro de matrimonio actualizado correctamente'
              : 'Registro de matrimonio registrado correctamente'
          );
          this.regresar();
        },
        error: (err) => console.error(err)
      });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/sacramento/registros-matrimonio']);
  }
}
