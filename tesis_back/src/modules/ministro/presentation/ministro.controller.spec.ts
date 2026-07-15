jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { MinistroController } from './ministro.controller';

import { ListMinistroUseCase } from '../application/use-cases/ListMinistro.use-case';
import { RegisterMinistroUseCase } from '../application/use-cases/RegisterMinistro.use-case';
import { GetMinistroUseCase } from '../application/use-cases/GetMinistro.use-case';
import { UpdateMinistroUseCase } from '../application/use-cases/UpdateMinistro.use-case';
import { DeleteMinistroUseCase } from '../application/use-cases/DeleteMinistro.use-case';

describe('MinistroController', () => {
    let controller: MinistroController;

    const registerMinistroUseCase = { execute: jest.fn() };
    const listMinistroUseCase = { execute: jest.fn() };
    const getMinistroUseCase = { execute: jest.fn() };
    const updateMinistroUseCase = { execute: jest.fn() };
    const deleteMinistroUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [MinistroController],
            providers: [
                { provide: RegisterMinistroUseCase, useValue: registerMinistroUseCase },
                { provide: ListMinistroUseCase, useValue: listMinistroUseCase },
                { provide: GetMinistroUseCase, useValue: getMinistroUseCase },
                { provide: UpdateMinistroUseCase, useValue: updateMinistroUseCase },
                { provide: DeleteMinistroUseCase, useValue: deleteMinistroUseCase },
            ],
        }).compile();

        controller = module.get<MinistroController>(MinistroController);
        jest.clearAllMocks();
    });

    it('crear → debe registrar y retornar DTO', async () => {
        registerMinistroUseCase.execute.mockResolvedValue({ id: 1, nombre: 'Carlos' });

        const dto: any = { nombre: 'Carlos' };
        const result = await controller.crear(dto);

        expect(registerMinistroUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    it('listar → debe devolver lista', async () => {
        listMinistroUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listMinistroUseCase.execute).toHaveBeenCalledWith();
        expect(result).toHaveLength(2);
    });

    it('obtener → retorna ministro si existe', async () => {
        getMinistroUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getMinistroUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getMinistroUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('actualizar → llama al usecase con id y payload', async () => {
        updateMinistroUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { nombre: 'Nuevo' };
        await controller.actualizar('5', payload);

        expect(updateMinistroUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    it('eliminar → llama al usecase con id', async () => {
        deleteMinistroUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deleteMinistroUseCase.execute).toHaveBeenCalledWith(7);
    });
});
