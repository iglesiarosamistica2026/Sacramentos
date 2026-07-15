jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';



import { ListCharlaBautizoUseCase } from '../application/use-cases/ListCharlaBautizo.use-case';
import { RegisterCharlaBautizoUseCase } from '../application/use-cases/RegisterCharlaBautizo.use-case';
import { GetCharlaBautizoUseCase } from '../application/use-cases/GetCharlaBautizo.use-case';
import { UpdateCharlaBautizoUseCase } from '../application/use-cases/UpdateCharlaBautizo.use-case';
import { DeleteCharlaBautizoUseCase } from '../application/use-cases/DeleteCharlaBautizo.use-case';
import { CharlaBautizoController } from './charla_bautizo.controller';

describe('CharlaBautizoController', () => {
    let controller: CharlaBautizoController;

    const registerCharlaBautizoUseCase = { execute: jest.fn() };
    const listCharlaBautizoUseCase = { execute: jest.fn() };
    const getCharlaBautizoUseCase = { execute: jest.fn() };
    const updateCharlaBautizoUseCase = { execute: jest.fn() };
    const deleteCharlaBautizoUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [CharlaBautizoController],
            providers: [
                { provide: RegisterCharlaBautizoUseCase, useValue: registerCharlaBautizoUseCase },
                { provide: ListCharlaBautizoUseCase, useValue: listCharlaBautizoUseCase },
                { provide: GetCharlaBautizoUseCase, useValue: getCharlaBautizoUseCase },
                { provide: UpdateCharlaBautizoUseCase, useValue: updateCharlaBautizoUseCase },
                { provide: DeleteCharlaBautizoUseCase, useValue: deleteCharlaBautizoUseCase },
            ],
        }).compile();

        controller = module.get<CharlaBautizoController>(CharlaBautizoController);
        jest.clearAllMocks();
    });

    // ===============================
    // POST
    // ===============================
    it('crear → debe registrar y retornar DTO', async () => {
        registerCharlaBautizoUseCase.execute.mockResolvedValue({ id: 1, certificado_tipo: 'NORMAL' });

        const dto: any = { certificado_tipo: 'NORMAL' };
        const result = await controller.crear(dto);

        expect(registerCharlaBautizoUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    // ===============================
    // GET LIST
    // ===============================
    it('listar → debe devolver lista sin filtros', async () => {
        listCharlaBautizoUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listCharlaBautizoUseCase.execute).toHaveBeenCalledWith(undefined);
        expect(result).toHaveLength(2);
    });

    it('listar → debe enviar filtros si existe certificado_tipo', async () => {
        listCharlaBautizoUseCase.execute.mockResolvedValue([]);

        await controller.listar('NORMAL');

        expect(listCharlaBautizoUseCase.execute).toHaveBeenCalledWith({
            certificado_tipo: 'NORMAL',
        });
    });

    // ===============================
    // GET BY ID
    // ===============================
    it('obtener → retorna charla si existe', async () => {
        getCharlaBautizoUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getCharlaBautizoUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getCharlaBautizoUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99'))
            .rejects
            .toBeInstanceOf(NotFoundException);
    });

    // ===============================
    // PUT
    // ===============================
    it('actualizar → llama al usecase con id y payload', async () => {
        updateCharlaBautizoUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { certificado_tipo: 'ESPECIAL' };
        await controller.actualizar('5', payload);

        expect(updateCharlaBautizoUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    // ===============================
    // DELETE
    // ===============================
    it('eliminar → llama al usecase con id', async () => {
        deleteCharlaBautizoUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deleteCharlaBautizoUseCase.execute).toHaveBeenCalledWith(7);
    });
});
