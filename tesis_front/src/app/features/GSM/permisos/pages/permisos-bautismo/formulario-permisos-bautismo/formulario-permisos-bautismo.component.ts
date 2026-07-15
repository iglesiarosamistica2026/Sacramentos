import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { PermisosService } from '../../../services/permisos.service';
import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { PdfService } from '../../../../../../shared/pdf/services/pdf.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { finalize, forkJoin } from 'rxjs';

@Component({
  selector: 'app-formulario-permisos-bautismo',
  templateUrl: './formulario-permisos-bautismo.component.html',
  styleUrls: ['./formulario-permisos-bautismo.component.css']
})
export class FormularioPermisosBautismoComponent implements OnInit {

  idPermiso!: number;

  feligresBautizo: (Feligres & { nombreCompleto?: string })[] = [];
  feligresPadre: (Feligres & { nombreCompleto?: string })[] = [];
  feligresMadre: (Feligres & { nombreCompleto?: string })[] = [];

  ministrosFiltrados: (Ministro & { nombreCompleto?: string })[] = [];

  loadingMinistros = false;
  loadingBautizo = false;
  loadingPadre = false;
  loadingMadre = false;

  parroquias: Parametros[] = [];
  loading = false;

  formularioPermisoButismo: FormGroup = this.fb.group({
    tipo_sacramento: ['Bautismo'],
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
    private alertas: AlertasService,
    private pdfService: PdfService,
  ) { }

  ngOnInit(): void {
    this.idPermiso = Number(this.route.snapshot.paramMap.get('id')) || 0;
    this.cargarCombos();

    if (this.esEdicion()) {
      this.cargarPermiso(this.idPermiso);
    }
  }

  esEdicion(): boolean {
    return !!this.idPermiso;
  }

  private cargarCombos(): void {
    forkJoin({
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 }),
    }).subscribe({
      next: ({ parroquiasResp }) => {
        this.parroquias = parroquiasResp?.data ?? [];
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron cargar Parroquias');
        this.parroquias = [];
      }
    });
  }

  cargarPermiso(id: number): void {
    this.permisosService.obtenerPermisoPorId(id).subscribe({
      next: (data: any) => {

        const patch = {
          tipo_sacramento: data.tipo_sacramento ?? 'Bautismo',
          fecha_permiso: data.fecha_permiso,
          parroquia_destino: data.parroquia_destino,
          parroco_destino: this.toNumber(data.parroco_destino) || null,

          persona_sacramento1: this.toNumber(data.persona_sacramento1) || null,
          padre1: this.toNumber(data.padre1) || null,
          madre1: this.toNumber(data.madre1) || null,

          persona_sacramento2: this.toNumber(data.persona_sacramento2) || null,
          observacion: data.observacion,

          vicario_parroquial: data.vicario_parroquial,
          vicario_episcopal: data.vicario_episcopal
        };

        this.formularioPermisoButismo.patchValue(patch);

        this.precargarFeligresEdicion([
          { id: patch.persona_sacramento1, target: 'bautizo' },
          { id: patch.padre1, target: 'padre' },
          { id: patch.madre1, target: 'madre' },
        ]);

        const idMinistro = this.toNumber(patch.parroco_destino);
        if (idMinistro) this.precargarMinistroEdicion(idMinistro);
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar el permiso bautismal');
      }
    });
  }


  buscarFeligres(term: string, target: 'bautizo' | 'padre' | 'madre'): void {
    const value = (term || '').trim();

    if (value.length < 3) {
      this.setTargetList(target, []);
      return;
    }

    this.setTargetLoading(target, true);

    this.feligresService.listarFeligres({ nombreCompleto: value, page: 1, limit: 50 })
      .pipe(finalize(() => this.setTargetLoading(target, false)))
      .subscribe({
        next: (resp) => {
          const lista = resp?.data ?? [];
          const data = lista.map((f: any) => ({
            ...f,
            id: this.toNumber(f.id),
            nombreCompleto: `${f.nombres ?? ''} ${f.apellidos ?? ''}`.trim()
          }));
          this.setTargetList(target, data);
        },
        error: () => this.setTargetList(target, [])
      });
  }

  buscarMinistro(term: string): void {
    const value = (term || '').trim();

    if (value.length < 3) {
      this.ministrosFiltrados = [];
      return;
    }

    this.loadingMinistros = true;

    this.ministroService.listarMinistros({ nombreCompleto: value, page: 1, limit: 50 })
      .pipe(finalize(() => this.loadingMinistros = false))
      .subscribe({
        next: (resp) => {
          const lista = resp?.data ?? [];
          this.ministrosFiltrados = lista.map((m: any) => ({
            ...m,
            id: this.toNumber(m.id),
            nombreCompleto: `${m.nombres ?? ''} ${m.apellidos ?? ''}`.trim()
          }));
        },
        error: () => this.ministrosFiltrados = []
      });
  }

  private setTargetList(target: 'bautizo' | 'padre' | 'madre', data: any[]): void {
    if (target === 'bautizo') this.feligresBautizo = data;
    if (target === 'padre') this.feligresPadre = data;
    if (target === 'madre') this.feligresMadre = data;
  }

  private setTargetLoading(target: 'bautizo' | 'padre' | 'madre', val: boolean): void {
    if (target === 'bautizo') this.loadingBautizo = val;
    if (target === 'padre') this.loadingPadre = val;
    if (target === 'madre') this.loadingMadre = val;
  }


  private precargarFeligresEdicion(items: { id: any, target: 'bautizo' | 'padre' | 'madre' }[]): void {
    items.forEach(({ id, target }) => {
      const numericId = this.toNumber(id);
      if (!numericId) return;

      this.feligresService.obtenerFeligresPorId(numericId).subscribe({
        next: (resp: any) => {
          const f = resp?.data ?? resp;

          const item = {
            ...f,
            id: this.toNumber(f.id),
            nombreCompleto: `${f.nombres ?? ''} ${f.apellidos ?? ''}`.trim()
          };

          const pushUnique = (arr: any[]) => {
            if (!arr.some(x => this.toNumber(x.id) === item.id)) arr.unshift(item);
            return [...arr];
          };

          if (target === 'bautizo') this.feligresBautizo = pushUnique(this.feligresBautizo);
          if (target === 'padre') this.feligresPadre = pushUnique(this.feligresPadre);
          if (target === 'madre') this.feligresMadre = pushUnique(this.feligresMadre);
        },
        error: () => { }
      });
    });
  }

  precargarMinistroEdicion(id: number): void {
    if (this.ministrosFiltrados.some(x => this.toNumber((x as any).id) === id)) return;

    this.loadingMinistros = true;

    this.ministroService.obtenerMinistroPorId(id)
      .pipe(finalize(() => this.loadingMinistros = false))
      .subscribe({
        next: (m: any) => {
          const item = { ...m, id: this.toNumber(m.id), nombreCompleto: `${m.nombres} ${m.apellidos}`.trim() };
          this.ministrosFiltrados = [item, ...this.ministrosFiltrados];
        },
        error: () => { }
      });
  }


  agregar(): void {
    if (this.loading) return;

    this.loading = true;

    const payload: any = { ...this.formularioPermisoButismo.value, tipo_sacramento: 'Bautismo' };
    payload.fecha_permiso = this.dateToNoShift(payload.fecha_permiso);

    if (payload.madre1 === '') payload.madre1 = null;
    if (payload.persona_sacramento2 === '') payload.persona_sacramento2 = null;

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
              ? 'Permiso bautismal actualizado correctamente'
              : 'Permiso bautismal creado correctamente'
          );
          this.regresar();
        },
        error: (err) => console.error(err)
      });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/permisos/registros-permiso-bautizo']);
  }

  private toNumber(v: any): number {
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  private dateToNoShift(dateStr: any): string {
    const d = String(dateStr || '').slice(0, 10);
    if (!d) return '';
    return `${d}T12:00:00`;
  }
}
