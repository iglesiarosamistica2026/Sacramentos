import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { SacramentosService } from '../../../services/sacramentos.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { Parametros } from 'src/app/features/GSM/mantenimientos/models/parametros';
import { finalize, forkJoin } from 'rxjs';


@Component({
  selector: 'app-formulario-bautismo',
  templateUrl: './formulario-bautismo.component.html',
  styleUrls: ['./formulario-bautismo.component.css']
})
export class FormularioBautismoComponent implements OnInit {

  idBautismo!: number;
  parroquias: Parametros[] = [];
  ciudades: Parametros[] = [];
  provincias: Parametros[] = [];
  loading = false;
  feligreses: (Feligres & { nombreCompleto?: string })[] = [];
  ministros: (Ministro & { nombreCompleto?: string })[] = [];
  feligresBautizado: any[] = [];
  feligresPadres: any[] = [];
  feligresPadrinos: any[] = [];
  feligresMadrinas: any[] = [];
  ministrosFiltrados: (Ministro & { nombreCompleto?: string })[] = [];
  loadingMinistros = false;
  loadingFeligresBautizado = false;
  loadingPadres = false;
  loadingPadrinos = false;
  loadingMadrinas = false;
  private mapaCantones = new Map<string, string>();

  formularioBautismo: FormGroup = this.fb.group({
    tipo_sacramento: ['Bautismo'],
    fecha_sacramento: [''],
    lugar_sacramento: [''],
    ministro_sacramento: [null],
    ciudad_sacramento: [''],
    provincia_sacramento: [''],

    persona_sacramento1: [null],
    fecha_nac_feligres: [''],
    lugar_nac_feligres: [''],

    padre1: [null],
    madre1: [null],
    padrino1: [null],
    padrino2: [null],
    madrina1: [null],
    madrina2: [null],

    persona_sacramento2: [null],
    padre2: [null],
    madre2: [null],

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
    private router: Router,
    private route: ActivatedRoute,
    private alertas: AlertasService,
    private feligresService: FeligresService,
    private ministroService: MinistroService,
    private sacramentosService: SacramentosService,
    private parametrosService: MantenimientoService,
  ) { }

  esEdicion(): boolean {
    return !!this.idBautismo;
  }

  ngOnInit(): void {
    this.idBautismo = Number(this.route.snapshot.paramMap.get('id')) || 0;

    this.cargarCombos();
    this.detectarCambioFeligres();

    if (this.esEdicion()) {
      this.cargarDatosEdicion();
    }
  }

  private cargarCombos(): void {
    forkJoin({
      parroquiasResp: this.parametrosService.listarParametros({ tipos: 'Parroquias', page: 1, limit: 2000 }),
      ciudadesResp: this.parametrosService.listarParametros({ tipos: 'Cantones', page: 1, limit: 2000 }),
      provinciasResp: this.parametrosService.listarParametros({ tipos: 'Provincias', page: 1, limit: 2000 }),
    }).subscribe({
      next: ({ parroquiasResp, ciudadesResp, provinciasResp }) => {
        this.parroquias = parroquiasResp?.data ?? [];
        this.ciudades = ciudadesResp?.data ?? [];
        this.provincias = provinciasResp?.data ?? [];

        this.mapaCantones = new Map(
          (this.ciudades ?? []).map(c => [String(c.codigo), c.descripcion])
        );
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudieron cargar Parroquias/Ciudades/Provincias');
      }
    });
  }


  cargarDatosEdicion() {
    this.sacramentosService.obtenerSacramentoPorId(this.idBautismo).subscribe({
      next: (data) => {
        this.formularioBautismo.patchValue({
          tipo_sacramento: data.tipo_sacramento,
          fecha_sacramento: data.fecha_sacramento,
          lugar_sacramento: data.lugar_sacramento,
          ministro_sacramento: data.ministro_sacramento,
          ciudad_sacramento: data.ciudad_sacramento,
          provincia_sacramento: data.provincia_sacramento,

          persona_sacramento1: data.persona_sacramento1,
          padre1: data.padre1,
          madre1: data.madre1,
          padrino1: data.padrino1,
          padrino2: data.padrino2,
          madrina1: data.madrina1,
          madrina2: data.madrina2,

          anio: data.anio,
          tomo: data.tomo,
          pagina: data.pagina,
          acta: data.acta,
          numero: data.numero,
          lugar_reg_civil: data.lugar_reg_civil,
          tomo_p: data.tomo_p,
          pagina_p: data.pagina_p,
          detalle_nm: data.detalle_nm,
          fecha_nm: data.fecha_nm,
          lugar_nm: data.lugar_nm,
          vicario_episcopal: data.vicario_episcopal,
          vicario_parroquial: data.vicario_parroquial,
        });

        this.precargarFeligresEdicion([
          { id: data.persona_sacramento1, target: 'bautizado' },
          { id: data.padre1, target: 'padres' },
          { id: data.madre1, target: 'padres' },
          { id: data.padrino1, target: 'padrinos' },
          { id: data.padrino2, target: 'padrinos' },
          { id: data.madrina1, target: 'madrinas' },
          { id: data.madrina2, target: 'madrinas' },
        ]);
        const idMinistro = Number(data.ministro_sacramento);
        if (idMinistro && !isNaN(idMinistro)) {
          this.precargarMinistroEdicion(idMinistro);
        }
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar el bautizo');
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
        },
        error: () => { }
      });
  }

  precargarFeligresEdicion(items: { id: any, target: 'bautizado' | 'padres' | 'padrinos' | 'madrinas' }[]) {
    items.forEach(({ id, target }) => {
      const numericId = Number(id);
      if (!numericId || isNaN(numericId)) return;

      this.feligresService.obtenerFeligresPorId(numericId).subscribe({
        next: (f: any) => {
          const item = { ...f, nombreCompleto: `${f.nombres} ${f.apellidos}` };

          if (target === 'bautizado') {
            if (!this.feligresBautizado.some(x => Number(x.id) === numericId)) {
              this.feligresBautizado = [item, ...this.feligresBautizado];
            }
            this.formularioBautismo.patchValue({
              fecha_nac_feligres: item.fecha_nacimiento,
              lugar_nac_feligres: this.descCodigo(item.ciudad_nacimiento, this.mapaCantones)
            });
          }

          if (target === 'padres') {
            if (!this.feligresPadres.some(x => Number(x.id) === numericId)) {
              this.feligresPadres = [item, ...this.feligresPadres];
            }
          }

          if (target === 'padrinos') {
            if (!this.feligresPadrinos.some(x => Number(x.id) === numericId)) {
              this.feligresPadrinos = [item, ...this.feligresPadrinos];
            }
          }

          if (target === 'madrinas') {
            if (!this.feligresMadrinas.some(x => Number(x.id) === numericId)) {
              this.feligresMadrinas = [item, ...this.feligresMadrinas];
            }
          }
        },
        error: (err) => console.error('Error al precargar feligrés', err)
      });
    });
  }

  cargarFeligreses() {
    this.feligresService.listarFeligres({ page: 1, limit: 2000 }).subscribe({
      next: (resp) => {
        const lista = resp?.data ?? [];
        this.feligreses = lista.map(f => ({
          ...f,
          nombreCompleto: `${f.nombres} ${f.apellidos}`
        }));
      }
    });
  }

  cargarMinistros() {
    this.ministroService.listarMinistros({ page: 1, limit: 2000 }).subscribe({
      next: (resp) => {
        const lista = resp?.data ?? [];
        this.ministros = lista.map(m => ({
          ...m,
          nombreCompleto: `${m.nombres} ${m.apellidos}`
        }));
      }
    });
  }

  detectarCambioFeligres() {
    this.formularioBautismo.get('persona_sacramento1')?.valueChanges.subscribe(rawId => {
      const id = Number(rawId);

      if (!id || isNaN(id)) {
        this.formularioBautismo.patchValue({
          fecha_nac_feligres: '',
          lugar_nac_feligres: ''
        });
        return;
      }

      const seleccionado = this.feligresBautizado.find(f => Number(f.id) === id);

      if (seleccionado) {
        this.formularioBautismo.patchValue({
          fecha_nac_feligres: seleccionado.fecha_nacimiento,
          lugar_nac_feligres: this.descCodigo(seleccionado.ciudad_nacimiento, this.mapaCantones)
        });
        return;
      }

      this.feligresService.obtenerFeligresPorId(id).subscribe({
        next: (f: any) => {
          const item = { ...f, nombreCompleto: `${f.nombres} ${f.apellidos}` };

          this.formularioBautismo.patchValue({
            fecha_nac_feligres: item.fecha_nacimiento,
            lugar_nac_feligres: this.descCodigo(item.ciudad_nacimiento, this.mapaCantones)
          });

          if (!this.feligresBautizado.some(x => Number(x.id) === Number(item.id))) {
            this.feligresBautizado = [item, ...this.feligresBautizado];
          }
        },
        error: () => {
          this.formularioBautismo.patchValue({
            fecha_nac_feligres: '',
            lugar_nac_feligres: ''
          });
        }
      });
    });
  }



  agregar() {
    if (this.loading) return;
    this.loading = true;

    const formValue = this.formularioBautismo.value;
    const payload = {
      ...formValue,
      tipo_sacramento: 'Bautismo'
    };

    delete (payload as any).fecha_nac_feligres;
    delete (payload as any).lugar_nac_feligres;

    const request$ = this.esEdicion()
      ? this.sacramentosService.actualizarSacramento(this.idBautismo, payload)
      : this.sacramentosService.crearSacramento(payload);

    request$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast(
            'success',
            this.esEdicion()
              ? 'Registro de bautizo actualizado correctamente'
              : 'Registro de bautizo registrado correctamente'
          );
          this.regresar();
        },
        error: (err) => {
          console.error(err);
        }
      });
  }


  regresar() {
    this.router.navigate(['/sacramentos/sacramento/registros-bautizo']);
  }

  buscarFeligres(term: string, target: 'bautizado' | 'padres' | 'padrinos' | 'madrinas') {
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
          const data = lista.map(f => ({
            ...f,
            nombreCompleto: `${f.nombres} ${f.apellidos}`
          }));
          this.setTargetList(target, data);
        },
        error: () => this.setTargetList(target, [])
      });
  }

  private setTargetList(target: any, data: any[]) {
    if (target === 'bautizado') this.feligresBautizado = data;
    if (target === 'padres') this.feligresPadres = data;
    if (target === 'padrinos') this.feligresPadrinos = data;
    if (target === 'madrinas') this.feligresMadrinas = data;
  }

  private setTargetLoading(target: any, val: boolean) {
    if (target === 'bautizado') this.loadingFeligresBautizado = val;
    if (target === 'padres') this.loadingPadres = val;
    if (target === 'padrinos') this.loadingPadrinos = val;
    if (target === 'madrinas') this.loadingMadrinas = val;
  }

  private descCodigo(codigo: any, mapa: Map<string, string>): string {
    if (codigo === null || codigo === undefined) return '';
    const key = String(codigo).trim();
    if (!key) return '';
    return mapa.get(key) ?? key;
  }

  buscarMinistro(term: string) {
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
          this.ministrosFiltrados = lista.map(m => ({
            ...m,
            nombreCompleto: `${m.nombres} ${m.apellidos}`
          }));
        },
        error: () => this.ministrosFiltrados = []
      });
  }


}
