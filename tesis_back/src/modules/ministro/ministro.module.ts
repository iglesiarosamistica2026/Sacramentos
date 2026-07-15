import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MinistroController } from './presentation/ministro.controller';
import { MinistroEntity } from './infrastructure/persistence/entities/ministro.entity';

import { MINISTRO_REPOSITORY } from './domain/repositories/MinistroRepository';
import { MinistroRepositoryImpl } from './infrastructure/ministro.repository.impl';

// Use cases
import { RegisterMinistroUseCase } from './application/use-cases/RegisterMinistro.use-case';
import { ListMinistroUseCase } from './application/use-cases/ListMinistro.use-case';
import { GetMinistroUseCase } from './application/use-cases/GetMinistro.use-case';
import { UpdateMinistroUseCase } from './application/use-cases/UpdateMinistro.use-case';
import { DeleteMinistroUseCase } from './application/use-cases/DeleteMinistro.use-case';

@Module({
    imports: [TypeOrmModule.forFeature([MinistroEntity])],
    providers: [
        {
            provide: MINISTRO_REPOSITORY,
            useClass: MinistroRepositoryImpl,
        },

        // Use cases
        RegisterMinistroUseCase,
        ListMinistroUseCase,
        GetMinistroUseCase,
        UpdateMinistroUseCase,
        DeleteMinistroUseCase,
    ],
    controllers: [MinistroController],
})
export class MinistroModule { }
