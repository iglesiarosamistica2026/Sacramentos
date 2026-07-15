import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HistorialSacramentalController } from './presentation/historial_sacramental.controller';
import { HistorialSacramentalEntity } from './infrastructure/persistence/entities/historial_sacramental.entity';

import { HISTORIAL_SACRAMENTAL_REPOSITORY } from './domain/repositories/HistorialSacramentalRepository';
import { HistorialSacramentalRepositoryImpl } from './infrastructure/historial_sacramental.repository.impl';

// Use cases
import { RegisterHistorialSacramentalUseCase } from './application/use-cases/RegisterHistorialSacramental.use-case';
import { ListHistorialSacramentalUseCase } from './application/use-cases/ListHistorialSacramental.use-case';
import { GetHistorialSacramentalUseCase } from './application/use-cases/GetHistorialSacramental.use-case';
import { UpdateHistorialSacramentalUseCase } from './application/use-cases/UpdateHistorialSacramental.use-case';
import { DeleteHistorialSacramentalUseCase } from './application/use-cases/DeleteHistorialSacramental.use-case';

@Module({
    imports: [TypeOrmModule.forFeature([HistorialSacramentalEntity])],
    providers: [
        {
            provide: HISTORIAL_SACRAMENTAL_REPOSITORY,
            useClass: HistorialSacramentalRepositoryImpl,
        },

        // Use cases
        RegisterHistorialSacramentalUseCase,
        ListHistorialSacramentalUseCase,
        GetHistorialSacramentalUseCase,
        UpdateHistorialSacramentalUseCase,
        DeleteHistorialSacramentalUseCase,
    ],
    controllers: [HistorialSacramentalController],
})
export class HistorialSacramentalModule { }
