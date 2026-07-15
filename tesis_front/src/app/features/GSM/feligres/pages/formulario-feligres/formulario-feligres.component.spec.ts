import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { FormularioFeligresComponent } from './formulario-feligres.component';
import { FeligresService } from 'src/app/features/GSM/feligres/services/feligres.service';
import { AlertasService } from 'src/app/core/services/alertas.service';
import { MantenimientoService } from 'src/app/features/GSM/mantenimientos/services/mantenimiento.service';

describe('FormularioFeligresComponent', () => {
    let component: FormularioFeligresComponent;
    let fixture: ComponentFixture<FormularioFeligresComponent>;

    let routerSpy: jasmine.SpyObj<Router>;
    let feligresServiceSpy: jasmine.SpyObj<FeligresService>;
    let parametrosServiceSpy: jasmine.SpyObj<MantenimientoService>;
    let alertasSpy: jasmine.SpyObj<AlertasService>;

    const routeMock: any = {
        snapshot: { params: { id: null } }
    };

    beforeEach(async () => {
        routerSpy = jasmine.createSpyObj('Router', ['navigate']);

        feligresServiceSpy = jasmine.createSpyObj('FeligresService', [
            'crearFeligres',
            'actualizarFeligres',
            'obtenerFeligresPorId',
        ]);

        parametrosServiceSpy = jasmine.createSpyObj('MantenimientoService', [
            'listarParametros'
        ]);

        alertasSpy = jasmine.createSpyObj('AlertasService', ['toast']);

        feligresServiceSpy.crearFeligres.and.returnValue(of({}));
        feligresServiceSpy.actualizarFeligres.and.returnValue(of({}));
        feligresServiceSpy.obtenerFeligresPorId.and.returnValue(of({}));

        parametrosServiceSpy.listarParametros.and.callFake((params: any) => {
            if (params?.tipos === 'Cantones') return of([]);
            if (params?.tipos === 'Nacionalidad') return of([]);
            return of([]);
        });

        await TestBed.configureTestingModule({
            imports: [ReactiveFormsModule],
            declarations: [FormularioFeligresComponent],
            providers: [
                { provide: Router, useValue: routerSpy },
                { provide: ActivatedRoute, useValue: routeMock },
                { provide: FeligresService, useValue: feligresServiceSpy },
                { provide: MantenimientoService, useValue: parametrosServiceSpy },
                { provide: AlertasService, useValue: alertasSpy },
            ],
        }).compileComponents();
    });

    function createComponent() {
        fixture = TestBed.createComponent(FormularioFeligresComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    }

    it('should create', () => {
        routeMock.snapshot.params.id = null;
        createComponent();
        expect(component).toBeTruthy();
    });

    it('ngOnInit: siempre debe cargar combos', () => {
        routeMock.snapshot.params.id = null;
        createComponent();

        expect(parametrosServiceSpy.listarParametros).toHaveBeenCalledWith({ tipos: 'Cantones' });
        expect(parametrosServiceSpy.listarParametros).toHaveBeenCalledWith({ tipos: 'Nacionalidad' });
    });

    it('ngOnInit: si viene id en la ruta, debe cargar el feligrés', () => {
        routeMock.snapshot.params.id = 10;
        createComponent();

        expect(component.idFeligres).toBe(10);
        expect(feligresServiceSpy.obtenerFeligresPorId).toHaveBeenCalledWith(10);
    });

    it('agregar: en modo creación debe llamar crearFeligres y navegar', () => {
        routeMock.snapshot.params.id = null;
        createComponent();

        component.idFeligres = 0;
        component.formularioFeligres.patchValue({ nombres: 'Juan' });

        component.agregar();

        expect(feligresServiceSpy.crearFeligres).toHaveBeenCalled();
        expect(alertasSpy.toast).toHaveBeenCalledWith('success', 'Feligrés creado correctamente');
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/modulo/feligres/registros']);
    });

    it('agregar: en modo edición debe llamar actualizarFeligres y navegar', () => {
        routeMock.snapshot.params.id = 5;
        createComponent();

        component.idFeligres = 5;
        component.formularioFeligres.patchValue({ nombres: 'Pedro' });

        component.agregar();

        expect(feligresServiceSpy.actualizarFeligres).toHaveBeenCalledWith(5, jasmine.any(Object));
        expect(alertasSpy.toast).toHaveBeenCalledWith('success', 'Feligrés actualizado correctamente');
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/modulo/feligres/registros']);
    });

    it('cargarFeligres: debe patchValue con la data', () => {
        routeMock.snapshot.params.id = null;
        createComponent();

        const data = { nombres: 'Ana', apellidos: 'Lopez' };
        feligresServiceSpy.obtenerFeligresPorId.and.returnValue(of(data));

        component.cargarFeligres(2);

        expect(component.formularioFeligres.value.nombres).toBe('Ana');
        expect(component.formularioFeligres.value.apellidos).toBe('Lopez');
    });

    it('agregar: si crearFeligres falla debe mostrar toast error', () => {
        routeMock.snapshot.params.id = null;
        createComponent();

        component.idFeligres = 0;
        feligresServiceSpy.crearFeligres.and.returnValue(throwError(() => new Error('boom')));

        component.agregar();

        expect(alertasSpy.toast).toHaveBeenCalledWith('error', 'Error al registrar el feligrés');
    });

    it('cargarCombos: si falla debe mostrar toast error', () => {
        spyOn(console, 'error');

        routeMock.snapshot.params.id = null;

        parametrosServiceSpy.listarParametros.and.returnValue(
            throwError(() => new Error('combo fail'))
        );

        createComponent();

        expect(alertasSpy.toast).toHaveBeenCalledWith(
            'error',
            'No se pudieron cargar Cantones/Nacionalidad'
        );
    });


    it('regresar: debe navegar al listado', () => {
        routeMock.snapshot.params.id = null;
        createComponent();

        component.regresar();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/modulo/feligres/registros']);
    });
});
