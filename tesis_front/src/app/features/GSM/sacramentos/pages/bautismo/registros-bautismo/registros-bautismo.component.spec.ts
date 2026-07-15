import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { RegistrosBautismoComponent } from './registros-bautismo.component';

import { SacramentosService } from '../../../services/sacramentos.service';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { MinistroService } from 'src/app/features/GSM/ministro/services/ministro.service';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { PdfService } from 'src/app/shared/pdf/services/pdf.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('RegistrosBautismoComponent', () => {
    let component: RegistrosBautismoComponent;
    let fixture: ComponentFixture<RegistrosBautismoComponent>;

    let sacramentoServiceSpy: jasmine.SpyObj<SacramentosService>;
    let feligresServiceSpy: jasmine.SpyObj<FeligresService>;
    let ministroServiceSpy: jasmine.SpyObj<MinistroService>;
    let alertasSpy: jasmine.SpyObj<AlertasService>;
    let routerSpy: jasmine.SpyObj<Router>;
    let pdfSpy: jasmine.SpyObj<PdfService>;
    let parametrosServiceSpy: jasmine.SpyObj<MantenimientoService>;

    beforeEach(async () => {
        sacramentoServiceSpy = jasmine.createSpyObj('SacramentosService', [
            'listarSacramentos',
            'eliminarSacramento'
        ]);

        feligresServiceSpy = jasmine.createSpyObj('FeligresService', ['listarFeligres']);
        ministroServiceSpy = jasmine.createSpyObj('MinistroService', ['listarMinistros']);

        alertasSpy = jasmine.createSpyObj('AlertasService', ['toast', 'confirmar']);
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);

        pdfSpy = jasmine.createSpyObj('PdfService', [
            'abrirEnNuevaPestanaCertificado',
            'descargarCertificado'
        ]);

        parametrosServiceSpy = jasmine.createSpyObj('MantenimientoService', ['listarParametros']);

        // Defaults: forkJoin data
        sacramentoServiceSpy.listarSacramentos.and.returnValue(of([] as any));
        feligresServiceSpy.listarFeligres.and.returnValue(of([] as any));
        ministroServiceSpy.listarMinistros.and.returnValue(of([] as any));
        parametrosServiceSpy.listarParametros.and.callFake((params: any) => {
            if (params?.tipos === 'Parroquias') return of([]);
            if (params?.tipos === 'Cantones') return of([]);
            if (params?.tipos === 'Provincias') return of([]);
            return of([]);
        });

        alertasSpy.confirmar.and.returnValue(Promise.resolve(true));
        sacramentoServiceSpy.eliminarSacramento.and.returnValue(of({} as any));

        await TestBed.configureTestingModule({
            declarations: [RegistrosBautismoComponent],
            providers: [
                { provide: SacramentosService, useValue: sacramentoServiceSpy },
                { provide: FeligresService, useValue: feligresServiceSpy },
                { provide: MinistroService, useValue: ministroServiceSpy },
                { provide: AlertasService, useValue: alertasSpy },
                { provide: Router, useValue: routerSpy },
                { provide: PdfService, useValue: pdfSpy },
                { provide: MantenimientoService, useValue: parametrosServiceSpy },
            ],
            schemas: [NO_ERRORS_SCHEMA] // ✅ clave para <app-tabla-registros>
        }).compileComponents();
    });

    function createComponent() {
        fixture = TestBed.createComponent(RegistrosBautismoComponent);
        component = fixture.componentInstance;
        fixture.detectChanges(); // ngOnInit -> cargarSacramentos()
    }

    it('should create', () => {
        createComponent();
        expect(component).toBeTruthy();
    });

    it('ngOnInit: debe cargar sacramentos tipo Bautismo', () => {
        createComponent();
        expect(sacramentoServiceSpy.listarSacramentos).toHaveBeenCalledWith({ tipo: 'Bautismo' });
    });

    it('cargarSacramentos: debe mapear nombres de feligres/ministro y descripciones por código', () => {
        // data de prueba
        sacramentoServiceSpy.listarSacramentos.and.returnValue(
            of([
                {
                    id: 1,
                    tipo_sacramento: 'Bautismo',
                    fecha_sacramento: '2025-01-01',
                    persona_sacramento1: 10,
                    padre1: 11,
                    madre1: 12,
                    padrino1: 13,
                    padrino2: null,
                    madrina1: 14,
                    madrina2: null,
                    ministro_sacramento: 20,
                    lugar_sacramento: 'P1',
                    ciudad_sacramento: 'C1',
                    provincia_sacramento: 'PR1',
                    anio: '2025',
                    tomo: '1',
                    pagina: '2',
                    acta: '3',
                    numero: '4',
                } as any
            ])
        );

        feligresServiceSpy.listarFeligres.and.returnValue(
            of([
                { id: 10, nombres: 'Juan', apellidos: 'Perez', cedula: '1', ciudad_nacimiento: 'X', fecha_nacimiento: '2000-01-01' } as any,
                { id: 11, nombres: 'Padre', apellidos: 'Uno' } as any,
                { id: 12, nombres: 'Madre', apellidos: 'Uno' } as any,
                { id: 13, nombres: 'Padrino', apellidos: 'Uno' } as any,
                { id: 14, nombres: 'Madrina', apellidos: 'Uno' } as any,
            ])
        );

        ministroServiceSpy.listarMinistros.and.returnValue(
            of([{ id: 20, nombres: 'P.', apellidos: 'Carlos' } as any])
        );

        // parametros por código
        parametrosServiceSpy.listarParametros.and.callFake((params: any) => {
            if (params?.tipos === 'Parroquias') return of([{ codigo: 'P1', descripcion: 'Parroquia 1' } as any]);
            if (params?.tipos === 'Cantones') return of([{ codigo: 'C1', descripcion: 'Ciudad 1' } as any]);
            if (params?.tipos === 'Provincias') return of([{ codigo: 'PR1', descripcion: 'Provincia 1' } as any]);
            return of([]);
        });

        createComponent();

        expect(component.dataSacramentos.length).toBe(1);

        const row = component.dataSacramentos[0];
        expect(row.persona_sacramento1).toBe('Juan Perez');
        expect(row.padre1).toBe('Padre Uno');
        expect(row.madre1).toBe('Madre Uno');
        expect(row.padrino1).toBe('Padrino Uno');
        expect(row.madrina1).toBe('Madrina Uno');
        expect(row.ministro_sacramento).toBe('P. Carlos');

        expect(row.lugar_sacramento).toBe('Parroquia 1');
        expect(row.ciudad_sacramento).toBe('Ciudad 1');
        expect(row.provincia_sacramento).toBe('Provincia 1');
    });

    it('nuevo: debe navegar al formulario', () => {
        createComponent();
        component.nuevo();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/modulo/sacramento/formulario-bautizo']);
    });

    it('editar: debe navegar a editar con id', () => {
        createComponent();
        component.editar({ id: 9 } as any);
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/modulo/sacramento/editar-bautizo', 9]);
    });

    it('eliminar: si confirma, debe llamar eliminarSacramento y recargar', async () => {
        createComponent();

        const recargarSpy = spyOn<any>(component, 'cargarSacramentos').and.callThrough();

        await component.eliminar({ id: 1, tipo_sacramento: 'Bautismo' } as any);

        expect(alertasSpy.confirmar).toHaveBeenCalled();
        expect(sacramentoServiceSpy.eliminarSacramento).toHaveBeenCalledWith(1);
        expect(alertasSpy.toast).toHaveBeenCalledWith('success', 'Registro eliminado correctamente');
        expect(recargarSpy).toHaveBeenCalled();
    });

    it('verPdfRow: debe abrir certificado en nueva pestaña', () => {
        createComponent();

        // row mínimo
        const row: any = {
            id: 1,
            persona_sacramento1: 'Juan Perez',
            persona_sacramento1_id: null,
            fecha_sacramento: '2025-01-01',
            ministro_sacramento: 'P. Carlos',
            anio: '2025',
            tomo: '1',
            pagina: '2',
            acta: '3',
            numero: '4',
            ciudad_sacramento: 'Ciudad 1'
        };

        component.verPdfRow(row);

        expect(pdfSpy.abrirEnNuevaPestanaCertificado).toHaveBeenCalled();
        const args = pdfSpy.abrirEnNuevaPestanaCertificado.calls.mostRecent().args;
        expect(args[0]).toBe('CERTIFICADO_BAUTISMO');
    });

    it('descargarPdfRow: debe descargar certificado con nombre correcto', () => {
        createComponent();

        const row: any = {
            id: 22,
            persona_sacramento1: 'Juan Perez',
            persona_sacramento1_id: null,
            fecha_sacramento: '2025-01-01',
            ministro_sacramento: 'P. Carlos',
            anio: '2025',
            tomo: '1',
            pagina: '2',
            acta: '3',
            numero: '4',
            ciudad_sacramento: 'Ciudad 1'
        };

        component.descargarPdfRow(row);

        expect(pdfSpy.descargarCertificado).toHaveBeenCalled();
        const args = pdfSpy.descargarCertificado.calls.mostRecent().args;
        expect(args[0]).toBe('CERTIFICADO_BAUTISMO');
        expect(args[2]).toBe('certificado-bautismo-22.pdf');
    });
});
