jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';


import { ListPreSacramentoUseCase } from '../application/use-cases/ListPreSacramento.use-case';
import { RegisterPreSacramentoUseCase } from '../application/use-cases/RegisterPreSacramento.use-case';
import { GetPreSacramentoUseCase } from '../application/use-cases/GetPreSacramento.use-case';
import { UpdatePreSacramentoUseCase } from '../application/use-cases/UpdatePreSacramento.use-case';
import { DeletePreSacramentoUseCase } from '../application/use-cases/DeletePreSacramento.use-case';
import { PreSacramentoController } from './pre_sacramento.controller';

describe('PreSacramentoController', () => {
    let controller: PreSacramentoController;

    const registerPreSacramentoUseCase = { execute: jest.fn() };
    const listPreSacramentoUseCase = { execute: jest.fn() };
    const getPreSacramentoUseCase = { execute: jest.fn() };
    const updatePreSacramentoUseCase = { execute: jest.fn() };
    const deletePreSacramentoUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [PreSacramentoController],
            providers: [
                { provide: RegisterPreSacramentoUseCase, useValue: registerPreSacramentoUseCase },
                { provide: ListPreSacramentoUseCase, useValue: listPreSacramentoUseCase },
                { provide: GetPreSacramentoUseCase, useValue: getPreSacramentoUseCase },
                { provide: UpdatePreSacramentoUseCase, useValue: updatePreSacramentoUseCase },
                { provide: DeletePreSacramentoUseCase, useValue: deletePreSacramentoUseCase },
            ],
        }).compile();

        controller = module.get<PreSacramentoController>(PreSacramentoController);
        jest.clearAllMocks();
    });

    // ===============================
    // POST
    // ===============================
    it('crear → debe registrar y retornar DTO', async () => {
        registerPreSacramentoUseCase.execute.mockResolvedValue({ id: 1, tipo: 'Bautismo' });

        const dto: any = { tipo: 'Bautismo' };
        const result = await controller.crear(dto);

        expect(registerPreSacramentoUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    // ===============================
    // GET LIST
    // ===============================
    it('listar → debe devolver lista', async () => {
        listPreSacramentoUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listPreSacramentoUseCase.execute).toHaveBeenCalledWith();
        expect(result).toHaveLength(2);
    });

    // ===============================
    // GET BY ID
    // ===============================
    it('obtener → retorna pre-sacramento si existe', async () => {
        getPreSacramentoUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getPreSacramentoUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getPreSacramentoUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99')).rejects.toBeInstanceOf(NotFoundException);
    });

    // ===============================
    // PUT
    // ===============================
    it('actualizar → llama al usecase con id y payload', async () => {
        updatePreSacramentoUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { tipo: 'Confirmación' };
        await controller.actualizar('5', payload);

        expect(updatePreSacramentoUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    // ===============================
    // DELETE
    // ===============================
    it('eliminar → llama al usecase con id', async () => {
        deletePreSacramentoUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deletePreSacramentoUseCase.execute).toHaveBeenCalledWith(7);
    });
});
