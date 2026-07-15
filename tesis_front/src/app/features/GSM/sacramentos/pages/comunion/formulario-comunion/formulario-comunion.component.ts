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
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';

@Component({
  selector: 'app-formulario-comunion',
  templateUrl: './formulario-comunion.component.html',
  styleUrls: ['./formulario-comunion.component.css']
})
export class FormularioComunionComponent implements OnInit {

  parroquias: Parametros[] = [];
  ciudades: Parametros[] = [];
  provincias: Parametros[] = [];

  ministros: (Ministro & { nombreCompleto?: string })[] = [];
  ministrosFiltrados: (Ministro & { nombreCompleto?: string })[] = [];
  loadingMinistros = false;

  selectedFeligresId: number | null = null;
  selectedLugarId: string | null = null;

  tieneBautizo: boolean | null = null;
  cumpleRequisitos: boolean | null = null;

  mostrarFormulario = false;
  idComunion!: number;
  loading = false;

  feligresRequisitos: any[] = [];
  loadingRequisitos = false;

  feligresPersona: any[] = [];
  feligresPadres: any[] = [];
  feligresPadrinos: any[] = [];
  feligresMadrinas: any[] = [];

  loadingPersona = false;
  loadingPadres = false;
  loadingPadrinos = false;
  loadingMadrinas = false;

  formularioComunion: FormGroup = this.fb.group({
    tipo_sacramento: ['Comunion'],
    fecha_sacramento: [''],
    lugar_sacramento: [''],
    ministro_sacramento: [null],
    ciudad_sacramento: [''],
    provincia_sacramento: [''],

    persona_sacramento1: [null],
    fecha_nac_feligres: [''],
    lugar_nac_feligres: [''],
    fecha_bautizo: [''],
    parroquia_bautizo: [''],

    padre1: [null],
    madre1: [null],
    padrino1: [null],
    padrino2: [null],
    madrina1: [null],
    madrina2: [null],

    persona_sacramento2: [null],
    padre2: [null],
    madre2: [null],

    numero: [null],
    tomo_p: [''],
    pagina_p: [''],

    vicario_episcopal: [''],
    vicario_parroquial: [''],
  });

  constructor(
    private fb: FormBuilder,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private sacramentosService: SacramentosService,
    private alertas: AlertasService,
    private parametrosService: MantenimientoService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    this.idComunion = Number(this.route.snapshot.paramMap.get('id')) || 0;

    this.cargarCombos();
    this.cargarMinistros();
    this.detectarCambioFeligres();

    if (this.esEdicion()) {
      this.mostrarFormulario = true;
      this.cargarDatosEdicion();
    }
  }

  esEdicion(): boolean {
    return !!this.idComunion;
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

  private getDescripcionParroquia(codigo: string | null): string {
    if (!codigo) return '';
    const p = this.parroquias.find(x => String(x.codigo) === String(codigo));
    return p ? p.descripcion : String(codigo);
  }

  private getDescripcionCiudad(codigo: string | null): string {
    if (!codigo) return '';
    const c = this.ciudades.find(x => String(x.codigo) === String(codigo));
    return c ? c.descripcion : String(codigo);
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
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron cargar Parroquias/Ciudades/Provincias');
      }
    });
  }

  private cargarMinistros(): void {
    this.ministroService.listarMinistros({ page: 1, limit: 50000 } as any).subscribe({
      next: (resp: any) => {
        const lista = resp?.data ?? resp ?? [];
        this.ministros = (lista ?? []).map((m: any) => ({
          ...m,
          id: this.toNumber(m.id),
          nombreCompleto: this.nombreCompletoDePersona(m),
        }));
      },
      error: () => { this.ministros = []; }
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
            id: this.toNumber(m.id),
            nombreCompleto: this.nombreCompletoDePersona(m)
          }));
        },
        error: () => this.ministrosFiltrados = []
      });
  }

  buscarFeligres(term: string, target: 'requisitos' | 'persona' | 'padres' | 'padrinos' | 'madrinas') {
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
          const data = (lista ?? []).map((f: any) => ({
            ...f,
            id: this.toNumber(f.id),
            nombreCompleto: this.nombreCompletoDePersona(f)
          }));
          this.setTargetList(target, data);
        },
        error: () => this.setTargetList(target, [])
      });
  }

  private setTargetList(target: any, data: any[]) {
    if (target === 'requisitos') this.feligresRequisitos = data;
    if (target === 'persona') this.feligresPersona = data;
    if (target === 'padres') this.feligresPadres = data;
    if (target === 'padrinos') this.feligresPadrinos = data;
    if (target === 'madrinas') this.feligresMadrinas = data;
  }

  private setTargetLoading(target: any, val: boolean) {
    if (target === 'requisitos') this.loadingRequisitos = val;
    if (target === 'persona') this.loadingPersona = val;
    if (target === 'padres') this.loadingPadres = val;
    if (target === 'padrinos') this.loadingPadrinos = val;
    if (target === 'madrinas') this.loadingMadrinas = val;
  }

  private getBautismoPersona$(personaId: number) {
    if (!personaId) return of(null);

    return this.sacramentosService.listarSacramentos({
      tipo: 'Bautismo',
      personaId,
      page: 1,
      limit: 1
    } as any).pipe(
      map((resp: any) => (resp?.data ?? resp ?? []) as any[]),
      map((lista: any[]) => (lista.length ? lista[0] : null)),
      catchError(() => of(null))
    );
  }

  private evaluarRequisitosPersona(personaId: number): void {
    this.tieneBautizo = null;
    this.cumpleRequisitos = null;

    this.getBautismoPersona$(personaId).subscribe((row) => {
      const existe = !!row;
      this.tieneBautizo = existe;
      this.cumpleRequisitos = existe;
    });
  }

  onSeleccionarFeligres(id: number | null): void {
    this.selectedFeligresId = this.toNumber(id);

    if (!this.selectedFeligresId) {
      this.tieneBautizo = null;
      this.cumpleRequisitos = null;
      return;
    }

    this.evaluarRequisitosPersona(this.selectedFeligresId);
  }

  private setDatosPersonaBase(f: any): void {
    this.formularioComunion.patchValue({
      fecha_nac_feligres: f?.fecha_nacimiento ?? '',
      lugar_nac_feligres: this.getDescripcionCiudad(f?.ciudad_nacimiento ?? null),
    }, { emitEvent: false });
  }

  private setBautizoEnFormularioPorPersona(personaId: number): void {
    this.getBautismoPersona$(personaId).subscribe((row) => {
      if (row) {
        this.formularioComunion.patchValue({
          fecha_bautizo: row?.fecha_sacramento ?? '',
          parroquia_bautizo: this.getDescripcionParroquia(row?.lugar_sacramento ?? null),
        }, { emitEvent: false });
      } else {
        this.formularioComunion.patchValue({
          fecha_bautizo: '',
          parroquia_bautizo: '',
        }, { emitEvent: false });
      }
    });
  }

  detectarCambioFeligres(): void {
    this.formularioComunion.get('persona_sacramento1')?.valueChanges.subscribe((rawId: any) => {
      const id = this.toNumber(rawId);

      if (!id) {
        this.formularioComunion.patchValue({
          fecha_nac_feligres: '',
          lugar_nac_feligres: '',
          fecha_bautizo: '',
          parroquia_bautizo: ''
        }, { emitEvent: false });

        this.selectedFeligresId = null;
        this.tieneBautizo = null;
        this.cumpleRequisitos = null;
        return;
      }

      this.selectedFeligresId = id;

      const seleccionado = this.feligresPersona.find(x => this.toNumber(x?.id) === id);
      if (seleccionado) {
        this.setDatosPersonaBase(seleccionado);
        this.setBautizoEnFormularioPorPersona(id);
        this.evaluarRequisitosPersona(id);
        return;
      }

      this.feligresService.obtenerFeligresPorId(id).subscribe({
        next: (resp: any) => {
          const f = resp?.data ?? resp;
          const item = { ...f, id: this.toNumber(f?.id), nombreCompleto: this.nombreCompletoDePersona(f) };
          this.feligresPersona = [item, ...this.feligresPersona];

          this.setDatosPersonaBase(item);
          this.setBautizoEnFormularioPorPersona(id);
          this.evaluarRequisitosPersona(id);
        },
        error: () => {
          this.formularioComunion.patchValue({
            fecha_nac_feligres: '',
            lugar_nac_feligres: '',
            fecha_bautizo: '',
            parroquia_bautizo: ''
          }, { emitEvent: false });

          this.tieneBautizo = false;
          this.cumpleRequisitos = false;
        }
      });
    });
  }

  private precargarFeligresEdicion(items: { id: any, target: 'persona' | 'padres' | 'padrinos' | 'madrinas' }[]): void {
    items.forEach(({ id, target }) => {
      const numericId = this.toNumber(id);
      if (!numericId) return;

      this.feligresService.obtenerFeligresPorId(numericId).subscribe({
        next: (resp: any) => {
          const f = resp?.data ?? resp;
          const item = { ...f, id: this.toNumber(f?.id), nombreCompleto: this.nombreCompletoDePersona(f) };

          const pushUnique = (arr: any[]) => {
            if (!arr.some(x => this.toNumber(x?.id) === numericId)) return [item, ...arr];
            return arr;
          };

          if (target === 'persona') {
            this.feligresPersona = pushUnique(this.feligresPersona);
            this.setDatosPersonaBase(item);
            this.setBautizoEnFormularioPorPersona(numericId);
          }
          if (target === 'padres') this.feligresPadres = pushUnique(this.feligresPadres);
          if (target === 'padrinos') this.feligresPadrinos = pushUnique(this.feligresPadrinos);
          if (target === 'madrinas') this.feligresMadrinas = pushUnique(this.feligresMadrinas);
        },
        error: () => { }
      });
    });
  }

  precargarMinistroEdicion(id: number) {
    if (this.ministrosFiltrados.some(x => (this.toNumber(x?.id) ?? null) === id)) {
      this.formularioComunion.get('ministro_sacramento')?.setValue(id, { emitEvent: false });
      return;
    }

    this.loadingMinistros = true;

    this.ministroService.obtenerMinistroPorId(id)
      .pipe(finalize(() => this.loadingMinistros = false))
      .subscribe({
        next: (resp: any) => {
          const m = resp?.data ?? resp;
          const item = { ...m, id: this.toNumber(m?.id), nombreCompleto: this.nombreCompletoDePersona(m) };
          this.ministrosFiltrados = [item, ...this.ministrosFiltrados];

          this.formularioComunion.get('ministro_sacramento')?.setValue(item.id, { emitEvent: false });
        },
        error: () => { }
      });
  }

  cargarDatosEdicion(): void {
    this.sacramentosService.obtenerSacramentoPorId(this.idComunion).subscribe({
      next: (resp: any) => {
        const data = resp?.data ?? resp;

        const personaId = this.toNumber(data?.persona_sacramento1);

        this.formularioComunion.patchValue({
          tipo_sacramento: data?.tipo_sacramento ?? 'Comunion',
          fecha_sacramento: data?.fecha_sacramento ?? '',
          lugar_sacramento: data?.lugar_sacramento ?? '',
          ministro_sacramento: this.toNumber(data?.ministro_sacramento),
          ciudad_sacramento: data?.ciudad_sacramento ?? '',
          provincia_sacramento: data?.provincia_sacramento ?? '',

          persona_sacramento1: personaId,

          padre1: this.toNumber(data?.padre1),
          madre1: this.toNumber(data?.madre1),
          padrino1: this.toNumber(data?.padrino1),
          padrino2: this.toNumber(data?.padrino2),
          madrina1: this.toNumber(data?.madrina1),
          madrina2: this.toNumber(data?.madrina2),

          numero: data?.numero ?? null,
          tomo_p: data?.tomo_p ?? '',
          pagina_p: data?.pagina_p ?? '',
          vicario_episcopal: data?.vicario_episcopal ?? '',
          vicario_parroquial: data?.vicario_parroquial ?? '',
        }, { emitEvent: false });

        this.precargarFeligresEdicion([
          { id: personaId, target: 'persona' },
          { id: data?.padre1, target: 'padres' },
          { id: data?.madre1, target: 'padres' },
          { id: data?.padrino1, target: 'padrinos' },
          { id: data?.padrino2, target: 'padrinos' },
          { id: data?.madrina1, target: 'madrinas' },
          { id: data?.madrina2, target: 'madrinas' },
        ]);

        if (personaId) {
          this.selectedFeligresId = personaId;
          this.evaluarRequisitosPersona(personaId);
        } else {
          this.tieneBautizo = null;
          this.cumpleRequisitos = null;
        }

        const idMinistro = this.toNumber(data?.ministro_sacramento);
        if (idMinistro) this.precargarMinistroEdicion(idMinistro);
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar la comunión');
      }
    });
  }

  confirmar(): void {
    if (!this.selectedFeligresId) {
      this.alertas.toast('warning', 'Seleccione un feligrés');
      return;
    }

    if (!this.selectedLugarId) {
      this.alertas.toast('warning', 'Seleccione Lugar de comunión');
      return;
    }

    const seleccionado = this.feligresRequisitos.find(
      x => this.toNumber(x?.id) === this.selectedFeligresId
    );

    if (seleccionado && !this.feligresPersona.some(x => this.toNumber(x?.id) === this.selectedFeligresId)) {
      this.feligresPersona = [seleccionado, ...this.feligresPersona];
    }

    this.formularioComunion.get('lugar_sacramento')?.setValue(this.selectedLugarId, { emitEvent: false });
    this.formularioComunion.get('persona_sacramento1')?.setValue(this.selectedFeligresId);

    this.mostrarFormulario = true;
  }

  agregar(): void {
    if (this.loading) return;
    this.loading = true;

    const payload: any = {
      ...this.formularioComunion.value,
      tipo_sacramento: 'Comunion'
    };

    delete payload.fecha_nac_feligres;
    delete payload.lugar_nac_feligres;
    delete payload.parroquia_bautizo;
    delete payload.fecha_bautizo;

    const req$ = this.esEdicion()
      ? this.sacramentosService.actualizarSacramento(this.idComunion, payload)
      : this.sacramentosService.crearSacramento(payload);

    req$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast(
            'success',
            this.esEdicion()
              ? 'Registro de comunión actualizado correctamente'
              : 'Registro de comunión registrado correctamente'
          );
          this.regresar();
        },
        error: (err) => console.error(err)
      });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/sacramento/registros-comunion']);
  }
}
