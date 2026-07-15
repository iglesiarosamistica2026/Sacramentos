import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AlertasService } from 'src/app/core/services/alertas.service';

import { Feligres } from 'src/app/features/GSM/feligres/models/feligres';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';

import { Ministro } from 'src/app/features/GSM/ministro/models/ministro';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';

import { CartaConfirmacionService } from '../../../services/carta-confirmacion.service';

type FeligresItem = Feligres & { nombreCompleto?: string };
type MinistroItem = Ministro & { nombreCompleto?: string };

@Component({
  selector: 'app-formulario-carta-confirmacion',
  templateUrl: './formulario-carta-confirmacion.component.html',
  styleUrls: ['./formulario-carta-confirmacion.component.css']
})
export class FormularioCartaConfirmacionComponent implements OnInit {

  idCarta!: number;
  loading = false;

  tiposSacramento: string[] = ['Bautismo', 'Confirmación', 'Comunión', 'Matrimonio'];

  ministros: MinistroItem[] = [];
  loadingMinistro = false;

  feligresPersona: FeligresItem[] = [];
  loadingPersona = false;

  formularioCarta: FormGroup = this.fb.group({
    tipo_sacramento: [null],
    fecha: [''],
    persona_sacramento: [null],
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
    private cartaService: CartaConfirmacionService
  ) { }

  ngOnInit(): void {
    this.idCarta = Number(this.route.snapshot.paramMap.get('id')) || 0;

    if (this.esEdicion()) {
      this.cargarDatosEdicion();
    }
  }

  esEdicion(): boolean {
    return !!this.idCarta;
  }

  private toNumber(v: any): number {
    if (v && typeof v === 'object') v = v.id;
    const n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  buscarFeligres(term: string): void {
    const value = (term || '').trim();
    if (value.length < 3) {
      this.feligresPersona = [];
      return;
    }

    this.loadingPersona = true;

    this.feligresService.listarFeligres({ nombreCompleto: value, page: 1, limit: 10 })
      .pipe(finalize(() => (this.loadingPersona = false)))
      .subscribe({
        next: (resp: any) => {
          const lista = resp?.data ?? [];

          this.feligresPersona = (lista ?? []).map((f: any) => ({
            ...f,
            id: this.toNumber(f.id),
            nombreCompleto: `${f.nombres ?? ''} ${f.apellidos ?? ''}`.trim()
          }));
        },
        error: () => this.feligresPersona = []
      });

  }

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

        if (!this.feligresPersona.some(x => this.toNumber(x.id) === item.id)) {
          this.feligresPersona = [item, ...this.feligresPersona];
        }

        this.formularioCarta.get('persona_sacramento')?.setValue(item.id, { emitEvent: false });
      }
    });
  }


  // buscarMinistro(term: string): void {
  //   const value = (term || '').trim();
  //   if (value.length < 3) {
  //     this.ministros = [];
  //     return;
  //   }

  //   this.loadingMinistro = true;
  //   this.ministroService.listarMinistros({ nombreCompleto: value, page: 1, limit: 10 })
  //     .pipe(finalize(() => (this.loadingMinistro = false)))
  //     .subscribe({
  //       next: (resp: any) => {
  //         const lista = resp?.data ?? [];

  //         this.ministros = (lista ?? []).map((m: any) => ({
  //           ...m,
  //           id: this.toNumber(m.id),
  //           nombreCompleto: `${m.nombres ?? ''} ${m.apellidos ?? ''}`.trim()
  //         }));
  //       },
  //       error: () => this.ministros = []
  //     });

  // }

  // private precargarMinistroPorId(id: any): void {
  //   const numericId = this.toNumber(id);
  //   if (!numericId) return;

  //   if ((this.ministroService as any).obtenerMinistroPorId) {
  //     (this.ministroService as any).obtenerMinistroPorId(numericId).subscribe({
  //       next: (resp: any) => {
  //         const m = resp?.data ?? resp;
  //         const item: MinistroItem = {
  //           ...m,
  //           id: this.toNumber(m.id),
  //           nombreCompleto: `${m.nombres ?? ''} ${m.apellidos ?? ''}`.trim()
  //         };

  //         if (!this.ministros.some(x => this.toNumber(x.id) === item.id)) {
  //           this.ministros = [item, ...this.ministros];
  //         }

  //         this.formularioCarta.get('vicario_parroquial')?.setValue(item.id, { emitEvent: false });
  //       }
  //     });
  //     return;
  //   }

  //   this.ministroService.listarMinistros({ page: 1, limit: 10000 }).subscribe({
  //     next: (resp: any) => {
  //       const lista = resp?.data ?? [];
  //       const found = (lista ?? []).find((x: any) => this.toNumber(x.id) === numericId);
  //       if (!found) return;

  //       const item: MinistroItem = {
  //         ...found,
  //         id: this.toNumber(found.id),
  //         nombreCompleto: `${found.nombres ?? ''} ${found.apellidos ?? ''}`.trim()
  //       };

  //       if (!this.ministros.some(x => this.toNumber(x.id) === item.id)) {
  //         this.ministros = [item, ...this.ministros];
  //       }

  //       this.formularioCarta.get('vicario_parroquial')?.setValue(item.id, { emitEvent: false });
  //     }
  //   });

  // }

  cargarDatosEdicion(): void {
    this.cartaService.obtenerCartaConfirmacionPorId(this.idCarta).subscribe({
      next: (data: any) => {
        const patch = {
          tipo_sacramento: data.tipo_sacramento ?? null,
          fecha: data.fecha ? String(data.fecha).substring(0, 10) : '',
          persona_sacramento: this.toNumber(data.persona_sacramento) || null,
          vicario_parroquial: data.vicario_parroquial ?? '',
          vicario_episcopal: data.vicario_episcopal ?? ''
        };

        this.formularioCarta.patchValue(patch, { emitEvent: false });

        this.precargarFeligresPorId(patch.persona_sacramento);
        // this.precargarMinistroPorId(patch.vicario_parroquial); // ✅ precarga vicario
      },
      error: (err) => {
        console.error(err);
        this.alertas.toast('error', 'No se pudo cargar la carta de confirmación');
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

    const v = this.formularioCarta.value;

    const payload = {
      ...v,
      persona_sacramento: this.toNumber(v.persona_sacramento) || null,
      vicario_parroquial: v.vicario_parroquial || null,
      vicario_episcopal: v.vicario_episcopal || null
    };
    payload.fecha = this.dateToNoShift(payload.fecha);

    const request$ = this.esEdicion()
      ? this.cartaService.actualizarCartaConfirmacion(this.idCarta, payload)
      : this.cartaService.crearCartaConfirmacion(payload);

    request$
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.alertas.toast(
            'success',
            this.esEdicion()
              ? 'Carta de confirmación actualizada correctamente'
              : 'Carta de confirmación creada correctamente'
          );
          this.regresar();
        },
        error: (err) => {

        }
      });
  }

  regresar(): void {
    this.router.navigate(['/sacramentos/tramites/registros-carta-confirmacion']);
  }
}
