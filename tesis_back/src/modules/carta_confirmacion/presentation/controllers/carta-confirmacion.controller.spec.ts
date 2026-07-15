jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { CartaConfirmacionController } from './carta-confirmacion.controller';

import { RegisterCartaConfirmacionUseCase } from '../../application/use-cases/RegisterCartaConfirmacion.use-case';
import { ListCartaConfirmacionUseCase } from '../../application/use-cases/ListCartaConfirmacion.use-case';
import { GetCartaConfirmacionUseCase } from '../../application/use-cases/GetCartaConfirmacion.use-case';
import { UpdateCartaConfirmacionUseCase } from '../../application/use-cases/UpdateCartaConfirmacion.use-case';
import { DeleteCartaConfirmacionUseCase } from '../../application/use-cases/DeleteCartaConfirmacion.use-case';

describe('CartaConfirmacionController', () => {
    let controller: CartaConfirmacionController;

    const registerCartaConfirmacionUseCase = { execute: jest.fn() };
    const listCartaConfirmacionUseCase = { execute: jest.fn() };
    const getCartaConfirmacionUseCase = { execute: jest.fn() };
    const updateCartaConfirmacionUseCase = { execute: jest.fn() };
    const deleteCartaConfirmacionUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [CartaConfirmacionController],
            providers: [
                { provide: RegisterCartaConfirmacionUseCase, useValue: registerCartaConfirmacionUseCase },
                { provide: ListCartaConfirmacionUseCase, useValue: listCartaConfirmacionUseCase },
                { provide: GetCartaConfirmacionUseCase, useValue: getCartaConfirmacionUseCase },
                { provide: UpdateCartaConfirmacionUseCase, useValue: updateCartaConfirmacionUseCase },
                { provide: DeleteCartaConfirmacionUseCase, useValue: deleteCartaConfirmacionUseCase },
            ],
        }).compile();

        controller = module.get<CartaConfirmacionController>(CartaConfirmacionController);
        jest.clearAllMocks();
    });

    it('crear → debe registrar y retornar DTO', async () => {
        registerCartaConfirmacionUseCase.execute.mockResolvedValue({ id: 1 });

        const dto: any = { feligresId: 1 };
        const result = await controller.crear(dto);

        expect(registerCartaConfirmacionUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    it('listar → debe devolver lista', async () => {
        listCartaConfirmacionUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listCartaConfirmacionUseCase.execute).toHaveBeenCalledWith();
        expect(result).toHaveLength(2);
    });

    it('obtener → retorna carta si existe', async () => {
        getCartaConfirmacionUseCase.execute.mockResolvedValue({ id: 10 });

        const result = await controller.obtener('10');

        expect(getCartaConfirmacionUseCase.execute).toHaveBeenCalledWith(10);
        expect(result.id).toBe(10);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getCartaConfirmacionUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('actualizar → llama al usecase con id y payload', async () => {
        updateCartaConfirmacionUseCase.execute.mockResolvedValue(undefined);

        const payload: any = { observacion: 'Actualizado' };
        await controller.actualizar('5', payload);

        expect(updateCartaConfirmacionUseCase.execute).toHaveBeenCalledWith(5, payload);
    });

    it('eliminar → llama al usecase con id', async () => {
        deleteCartaConfirmacionUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('7');

        expect(deleteCartaConfirmacionUseCase.execute).toHaveBeenCalledWith(7);
    });
});
