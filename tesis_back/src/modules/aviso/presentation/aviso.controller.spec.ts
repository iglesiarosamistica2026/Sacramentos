jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { AvisoController } from './aviso.controller';

import { ListAvisoUseCase } from '../application/use-cases/ListAviso.use-case';
import { RegisterAvisoUseCase } from '../application/use-cases/RegisterAviso.use-case';
import { GetAvisoUseCase } from '../application/use-cases/GetAviso.use-case';
import { UpdateAvisoUseCase } from '../application/use-cases/UpdateAviso.use-case';
import { DeleteAvisoUseCase } from '../application/use-cases/DeleteAviso.use-case';

describe('AvisoController', () => {
    let controller: AvisoController;

    const registerAvisoUseCase = { execute: jest.fn() };
    const listAvisoUseCase = { execute: jest.fn() };
    const getAvisoUseCase = { execute: jest.fn() };
    const updateAvisoUseCase = { execute: jest.fn() };
    const deleteAvisoUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AvisoController],
            providers: [
                { provide: RegisterAvisoUseCase, useValue: registerAvisoUseCase },
                { provide: ListAvisoUseCase, useValue: listAvisoUseCase },
                { provide: GetAvisoUseCase, useValue: getAvisoUseCase },
                { provide: UpdateAvisoUseCase, useValue: updateAvisoUseCase },
                { provide: DeleteAvisoUseCase, useValue: deleteAvisoUseCase },
            ],
        }).compile();

        controller = module.get<AvisoController>(AvisoController);
        jest.clearAllMocks();
    });

    // ===============================
    // POST
    // ===============================
    it('crear → debe registrar y retornar DTO', async () => {
        const domainObj = { id: 1, tipo: 'GENERAL' };
        registerAvisoUseCase.execute.mockResolvedValue(domainObj);

        const dto: any = { tipo: 'GENERAL' };
        const result = await controller.crear(dto);

        expect(registerAvisoUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    // ===============================
    // GET LIST
    // ===============================
    it('listar → debe devolver lista sin filtros', async () => {
        listAvisoUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listAvisoUseCase.execute).toHaveBeenCalledWith(undefined);
        expect(result).toHaveLength(2);
    });

    it('listar → debe enviar filtros si existe tipo', async () => {
        listAvisoUseCase.execute.mockResolvedValue([]);

        await controller.listar('GENERAL');

        expect(listAvisoUseCase.execute).toHaveBeenCalledWith({ tipo: 'GENERAL' });
    });

    // ===============================
    // GET BY ID
    // ===============================
    it('obtener → retorna aviso si existe', async () => {
        getAvisoUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getAvisoUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getAvisoUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99')).rejects.toBeInstanceOf(NotFoundException);
    });

    // ===============================
    // PUT
    // ===============================
    it('actualizar → llama al usecase con id y payload', async () => {
        updateAvisoUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { tipo: 'URGENTE' };
        await controller.actualizar('5', payload);

        expect(updateAvisoUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    // ===============================
    // DELETE
    // ===============================
    it('eliminar → llama al usecase con id', async () => {
        deleteAvisoUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deleteAvisoUseCase.execute).toHaveBeenCalledWith(7);
    });
});
