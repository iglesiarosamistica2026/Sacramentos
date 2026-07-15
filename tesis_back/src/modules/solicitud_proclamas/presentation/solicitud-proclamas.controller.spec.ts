jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';


import { ListSolicitudProclamasUseCase } from '../application/use-cases/ListSolicitudProclamas.use-case';
import { RegisterSolicitudProclamasUseCase } from '../application/use-cases/RegisterSolicitudProclamas.use-case';
import { GetSolicitudProclamasUseCase } from '../application/use-cases/GetSolicitudProclamas.use-case';
import { UpdateSolicitudProclamasUseCase } from '../application/use-cases/UpdateSolicitudProclamas.use-case';
import { DeleteSolicitudProclamasUseCase } from '../application/use-cases/DeleteSolicitudProclamas.use-case';
import { SolicitudProclamasController } from './solicitud_proclamas.controller';

describe('SolicitudProclamasController', () => {
    let controller: SolicitudProclamasController;

    const registerSolicitudProclamasUseCase = { execute: jest.fn() };
    const listSolicitudProclamasUseCase = { execute: jest.fn() };
    const getSolicitudProclamasUseCase = { execute: jest.fn() };
    const updateSolicitudProclamasUseCase = { execute: jest.fn() };
    const deleteSolicitudProclamasUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [SolicitudProclamasController],
            providers: [
                { provide: RegisterSolicitudProclamasUseCase, useValue: registerSolicitudProclamasUseCase },
                { provide: ListSolicitudProclamasUseCase, useValue: listSolicitudProclamasUseCase },
                { provide: GetSolicitudProclamasUseCase, useValue: getSolicitudProclamasUseCase },
                { provide: UpdateSolicitudProclamasUseCase, useValue: updateSolicitudProclamasUseCase },
                { provide: DeleteSolicitudProclamasUseCase, useValue: deleteSolicitudProclamasUseCase },
            ],
        }).compile();

        controller = module.get<SolicitudProclamasController>(SolicitudProclamasController);
        jest.clearAllMocks();
    });

    it('crear → debe registrar y retornar DTO', async () => {
        registerSolicitudProclamasUseCase.execute.mockResolvedValue({ id: 1 });

        const dto: any = { nombre: 'Juan' };
        const result = await controller.crear(dto);

        expect(registerSolicitudProclamasUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    it('listar → debe devolver lista', async () => {
        listSolicitudProclamasUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listSolicitudProclamasUseCase.execute).toHaveBeenCalledWith();
        expect(result).toHaveLength(2);
    });

    it('obtener → retorna solicitud si existe', async () => {
        getSolicitudProclamasUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getSolicitudProclamasUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getSolicitudProclamasUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('actualizar → llama al usecase con id y payload', async () => {
        updateSolicitudProclamasUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { estado: 'APROBADO' };
        await controller.actualizar('5', payload);

        expect(updateSolicitudProclamasUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    it('eliminar → llama al usecase con id', async () => {
        deleteSolicitudProclamasUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deleteSolicitudProclamasUseCase.execute).toHaveBeenCalledWith(7);
    });
});
