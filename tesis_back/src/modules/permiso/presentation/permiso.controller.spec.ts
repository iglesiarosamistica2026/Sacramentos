jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { PermisoController } from './permiso.controller';

import { ListPermisoUseCase } from '../application/use-cases/ListPermiso.use-case';
import { RegisterPermisoUseCase } from '../application/use-cases/RegisterPermiso.use-case';
import { GetPermisoUseCase } from '../application/use-cases/GetPermiso.use-case';
import { UpdatePermisoUseCase } from '../application/use-cases/UpdatePermiso.use-case';
import { DeletePermisoUseCase } from '../application/use-cases/DeletePermiso.use-case';

describe('PermisoController', () => {
    let controller: PermisoController;

    const registerPermisoUseCase = { execute: jest.fn() };
    const listPermisoUseCase = { execute: jest.fn() };
    const getPermisoUseCase = { execute: jest.fn() };
    const updatePermisoUseCase = { execute: jest.fn() };
    const deletePermisoUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [PermisoController],
            providers: [
                { provide: RegisterPermisoUseCase, useValue: registerPermisoUseCase },
                { provide: ListPermisoUseCase, useValue: listPermisoUseCase },
                { provide: GetPermisoUseCase, useValue: getPermisoUseCase },
                { provide: UpdatePermisoUseCase, useValue: updatePermisoUseCase },
                { provide: DeletePermisoUseCase, useValue: deletePermisoUseCase },
            ],
        }).compile();

        controller = module.get<PermisoController>(PermisoController);
        jest.clearAllMocks();
    });

    // ===============================
    // POST
    // ===============================
    it('crear → debe registrar y retornar DTO', async () => {
        const domainObj = { id: 1, tipo: 'LECTURA' };
        registerPermisoUseCase.execute.mockResolvedValue(domainObj);

        const dto: any = { tipo: 'LECTURA' };
        const result = await controller.crear(dto);

        expect(registerPermisoUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    // ===============================
    // GET LIST
    // ===============================
    it('listar → debe devolver lista sin filtros', async () => {
        listPermisoUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listPermisoUseCase.execute).toHaveBeenCalledWith(undefined);
        expect(result).toHaveLength(2);
    });

    it('listar → debe enviar filtros si existe tipo', async () => {
        listPermisoUseCase.execute.mockResolvedValue([]);

        await controller.listar('LECTURA');

        expect(listPermisoUseCase.execute).toHaveBeenCalledWith({ tipo: 'LECTURA' });
    });

    // ===============================
    // GET BY ID
    // ===============================
    it('obtener → retorna permiso si existe', async () => {
        getPermisoUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getPermisoUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getPermisoUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99')).rejects.toBeInstanceOf(NotFoundException);
    });

    // ===============================
    // PUT
    // ===============================
    it('actualizar → llama al usecase con id y payload', async () => {
        updatePermisoUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { tipo: 'ESCRITURA' };
        await controller.actualizar('5', payload);

        expect(updatePermisoUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    // ===============================
    // DELETE
    // ===============================
    it('eliminar → llama al usecase con id', async () => {
        deletePermisoUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deletePermisoUseCase.execute).toHaveBeenCalledWith(7);
    });
});
