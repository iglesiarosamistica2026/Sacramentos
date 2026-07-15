jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { IntencionController } from './intencion.controller';

import { RegisterIntencionUseCase } from '../../application/use-cases/RegisterIntencion.use-case';
import { ListIntencionUseCase } from '../../application/use-cases/ListIntencion.use-case';
import { GetIntencionUseCase } from '../../application/use-cases/GetIntencion.use-case';
import { UpdateIntencionUseCase } from '../../application/use-cases/UpdateIntencion.use-case';
import { DeleteIntencionUseCase } from '../../application/use-cases/DeleteIntencion.use-case';

describe('IntencionController', () => {
    let controller: IntencionController;

    const registerIntencionUseCase = { execute: jest.fn() };
    const listIntencionUseCase = { execute: jest.fn() };
    const getIntencionUseCase = { execute: jest.fn() };
    const updateIntencionUseCase = { execute: jest.fn() };
    const deleteIntencionUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [IntencionController],
            providers: [
                { provide: RegisterIntencionUseCase, useValue: registerIntencionUseCase },
                { provide: ListIntencionUseCase, useValue: listIntencionUseCase },
                { provide: GetIntencionUseCase, useValue: getIntencionUseCase },
                { provide: UpdateIntencionUseCase, useValue: updateIntencionUseCase },
                { provide: DeleteIntencionUseCase, useValue: deleteIntencionUseCase },
            ],
        }).compile();

        controller = module.get<IntencionController>(IntencionController);
        jest.clearAllMocks();
    });

    it('crear → debe registrar y retornar DTO', async () => {
        registerIntencionUseCase.execute.mockResolvedValue({ id: 1, descripcion: 'Salud' });

        const dto: any = { descripcion: 'Salud' };
        const result = await controller.crear(dto);

        expect(registerIntencionUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    it('listar → debe devolver lista', async () => {
        listIntencionUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listIntencionUseCase.execute).toHaveBeenCalledWith();
        expect(result).toHaveLength(2);
    });

    it('obtener → retorna intencion si existe', async () => {
        getIntencionUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getIntencionUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getIntencionUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('actualizar → llama al usecase con id y payload', async () => {
        updateIntencionUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { descripcion: 'Nueva intención' };
        await controller.actualizar('5', payload);

        expect(updateIntencionUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    it('eliminar → llama al usecase con id', async () => {
        deleteIntencionUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deleteIntencionUseCase.execute).toHaveBeenCalledWith(7);
    });
});
