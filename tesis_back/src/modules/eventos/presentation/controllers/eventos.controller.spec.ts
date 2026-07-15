jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { EventosController } from './eventos.controller';

import { RegisterEventosUseCase } from '../../application/use-cases/RegisterEventos.use-case';
import { ListEventosUseCase } from '../../application/use-cases/ListEventos.use-case';
import { GetEventosUseCase } from '../../application/use-cases/GetEventos.use-case';
import { UpdateEventosUseCase } from '../../application/use-cases/UpdateEventos.use-case';
import { DeleteEventosUseCase } from '../../application/use-cases/DeleteEventos.use-case';

describe('EventosController', () => {
    let controller: EventosController;

    const registerEventosUseCase = { execute: jest.fn() };
    const listEventosUseCase = { execute: jest.fn() };
    const getEventosUseCase = { execute: jest.fn() };
    const updateEventosUseCase = { execute: jest.fn() };
    const deleteEventosUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [EventosController],
            providers: [
                { provide: RegisterEventosUseCase, useValue: registerEventosUseCase },
                { provide: ListEventosUseCase, useValue: listEventosUseCase },
                { provide: GetEventosUseCase, useValue: getEventosUseCase },
                { provide: UpdateEventosUseCase, useValue: updateEventosUseCase },
                { provide: DeleteEventosUseCase, useValue: deleteEventosUseCase },
            ],
        }).compile();

        controller = module.get<EventosController>(EventosController);
        jest.clearAllMocks();
    });

    it('crear → debe registrar y retornar DTO', async () => {
        registerEventosUseCase.execute.mockResolvedValue({ id: 1, tipo: 'MISA' });

        const dto: any = { tipo: 'MISA' };
        const result = await controller.crear(dto);

        expect(registerEventosUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    it('listar → debe devolver lista', async () => {
        listEventosUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listEventosUseCase.execute).toHaveBeenCalledWith();
        expect(result).toHaveLength(2);
    });

    it('obtener → retorna evento si existe', async () => {
        getEventosUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getEventosUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getEventosUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('actualizar → llama al usecase con id y payload', async () => {
        updateEventosUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { tipo: 'PROCESION' };
        await controller.actualizar('5', payload);

        expect(updateEventosUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    it('eliminar → llama al usecase con id', async () => {
        deleteEventosUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deleteEventosUseCase.execute).toHaveBeenCalledWith(7);
    });
});
