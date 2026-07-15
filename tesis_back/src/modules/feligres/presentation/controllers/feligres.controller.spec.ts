jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { FeligresController } from './feligres.controller';

import { ListFeligresUseCase } from '../../application/use-cases/ListFeligres.use-case';
import { RegisterFeligresUseCase } from '../../application/use-cases/RegisterFeligres.use-case';
import { GetFeligresUseCase } from '../../application/use-cases/GetFeligres.use-case';
import { UpdateFeligresUseCase } from '../../application/use-cases/UpdateFeligres.use-case';
import { DeleteFeligresUseCase } from '../../application/use-cases/DeleteFeligres.use-case';

describe('FeligresController', () => {
    let controller: FeligresController;

    const registerFeligresUseCase = { execute: jest.fn() };
    const listFeligresUseCase = { execute: jest.fn() };
    const getFeligresUseCase = { execute: jest.fn() };
    const updateFeligresUseCase = { execute: jest.fn() };
    const deleteFeligresUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [FeligresController],
            providers: [
                { provide: RegisterFeligresUseCase, useValue: registerFeligresUseCase },
                { provide: ListFeligresUseCase, useValue: listFeligresUseCase },
                { provide: GetFeligresUseCase, useValue: getFeligresUseCase },
                { provide: UpdateFeligresUseCase, useValue: updateFeligresUseCase },
                { provide: DeleteFeligresUseCase, useValue: deleteFeligresUseCase },
            ],
        }).compile();

        controller = module.get<FeligresController>(FeligresController);
        jest.clearAllMocks();
    });

    it('crear → debe registrar y retornar DTO', async () => {
        registerFeligresUseCase.execute.mockResolvedValue({ id: 1, nombre: 'Juan' });

        const dto: any = { nombre: 'Juan' };
        const result = await controller.crear(dto);

        expect(registerFeligresUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    it('listar → debe devolver lista', async () => {
        listFeligresUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listFeligresUseCase.execute).toHaveBeenCalledWith();
        expect(result).toHaveLength(2);
    });

    it('obtener → retorna feligres si existe', async () => {
        getFeligresUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getFeligresUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getFeligresUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('actualizar → llama al usecase con id y payload', async () => {
        updateFeligresUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { nombre: 'Pedro' };
        await controller.actualizar('5', payload);

        expect(updateFeligresUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    it('eliminar → llama al usecase con id', async () => {
        deleteFeligresUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deleteFeligresUseCase.execute).toHaveBeenCalledWith(7);
    });
});
