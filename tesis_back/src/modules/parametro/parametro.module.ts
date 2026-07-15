import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ParametroController } from './presentation/parametro.controller';
import { ParametroEntity } from './infrastructure/persistence/entities/parametro.entity';

import { PARAMETRO_REPOSITORY } from './domain/repositories/ParametroRepository';
import { ParametroRepositoryImpl } from './infrastructure/parametro.repository.impl';

// Use cases
import { RegisterParametroUseCase } from './application/use-cases/RegisterParametro.use-case';
import { ListParametroUseCase } from './application/use-cases/ListParametro.use-case';
import { GetParametroUseCase } from './application/use-cases/GetParametro.use-case';
import { UpdateParametroUseCase } from './application/use-cases/UpdateParametro.use-case';
import { DeleteParametroUseCase } from './application/use-cases/DeleteParametro.use-case';

@Module({
    imports: [TypeOrmModule.forFeature([ParametroEntity])],
    providers: [
        {
            provide: PARAMETRO_REPOSITORY,
            useClass: ParametroRepositoryImpl,
        },

        // Use cases
        RegisterParametroUseCase,
        ListParametroUseCase,
        GetParametroUseCase,
        UpdateParametroUseCase,
        DeleteParametroUseCase,
    ],
    controllers: [ParametroController],
})
export class ParametroModule { }
