
jest.mock('src/modules/auth/infrastructure/JwtAuth.guard', () => ({
    JwtAuthGuard: class JwtAuthGuardMock { },
}));
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { ListHistorialSacramentalUseCase } from '../application/use-cases/ListHistorialSacramental.use-case';
import { RegisterHistorialSacramentalUseCase } from '../application/use-cases/RegisterHistorialSacramental.use-case';
import { GetHistorialSacramentalUseCase } from '../application/use-cases/GetHistorialSacramental.use-case';
import { UpdateHistorialSacramentalUseCase } from '../application/use-cases/UpdateHistorialSacramental.use-case';
import { DeleteHistorialSacramentalUseCase } from '../application/use-cases/DeleteHistorialSacramental.use-case';

import { HistorialSacramentalController } from './historial_sacramental.controller';



describe('HistorialSacramentalController', () => {
    let controller: HistorialSacramentalController;

    // Mocks de use cases
    const registerUseCase = { execute: jest.fn() };
    const listUseCase = { execute: jest.fn() };
    const getUseCase = { execute: jest.fn() };
    const updateUseCase = { execute: jest.fn() };
    const deleteUseCase = { execute: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [HistorialSacramentalController],
            providers: [
                { provide: RegisterHistorialSacramentalUseCase, useValue: registerUseCase },
                { provide: ListHistorialSacramentalUseCase, useValue: listUseCase },
                { provide: GetHistorialSacramentalUseCase, useValue: getUseCase },
                { provide: UpdateHistorialSacramentalUseCase, useValue: updateUseCase },
                { provide: DeleteHistorialSacramentalUseCase, useValue: deleteUseCase },
            ],
        }).compile();

        controller = module.get<HistorialSacramentalController>(HistorialSacramentalController);
        jest.clearAllMocks();
    });

    // ===============================
    // POST
    // ===============================
    it('crear → debe registrar y retornar DTO', async () => {
        const domainObj = { id: 1, tipo: 'Bautismo' };
        registerUseCase.execute.mockResolvedValue(domainObj);

        const dto: any = { tipo: 'Bautismo' };
        const result = await controller.crear(dto);

        expect(registerUseCase.execute).toHaveBeenCalledWith(dto);
        expect(result.id).toBe(1);
    });

    // ===============================
    // GET LIST
    // ===============================
    it('listar → debe devolver lista sin filtros', async () => {
        listUseCase.execute.mockResolvedValue([{ id: 1 }, { id: 2 }]);

        const result = await controller.listar();

        expect(listUseCase.execute).toHaveBeenCalledWith(undefined);
        expect(result.length).toBe(2);
    });

    it('listar → debe enviar filtros si existen', async () => {
        listUseCase.execute.mockResolvedValue([]);

        await controller.listar('Bautismo', '2025-01-01', '2025-12-31');

        expect(listUseCase.execute).toHaveBeenCalledWith({
            tipo: 'Bautismo',
            fechaInicio: '2025-01-01',
            fechaFin: '2025-12-31',
        });
    });

    // ===============================
    // GET BY ID
    // ===============================
    it('obtener → retorna historial si existe', async () => {
        getUseCase.execute.mockResolvedValue({ id: 1 });

        const result = await controller.obtener('1');

        expect(getUseCase.execute).toHaveBeenCalledWith(1);
        expect(result.id).toBe(1);
    });

    it('obtener → lanza NotFound si no existe', async () => {
        getUseCase.execute.mockResolvedValue(null);

        await expect(controller.obtener('99'))
            .rejects
            .toBeInstanceOf(NotFoundException);
    });

    // ===============================
    // PUT
    // ===============================
    it('actualizar → llama al usecase', async () => {
        updateUseCase.execute.mockResolvedValue(undefined);

        await controller.actualizar('1', { tipo: 'Confirmación' } as any);

        expect(updateUseCase.execute).toHaveBeenCalledWith(1, { tipo: 'Confirmación' });
    });

    // ===============================
    // DELETE
    // ===============================
    it('eliminar → llama al usecase', async () => {
        deleteUseCase.execute.mockResolvedValue(undefined);

        await controller.eliminar('1');

        expect(deleteUseCase.execute).toHaveBeenCalledWith(1);
    });
});
