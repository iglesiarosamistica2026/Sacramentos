import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CharlaBautizoController } from './presentation/charla_bautizo.controller';
import { CharlaBautizoEntity } from './infrastructure/persistence/entities/charla_bautizo.entity';

import { CHARLA_BAUTIZO_REPOSITORY } from './domain/repositories/CharlaBautizoRepository';
import { CharlaBautizoRepositoryImpl } from './infrastructure/charla_bautizo.repository.impl';

// Use cases
import { RegisterCharlaBautizoUseCase } from './application/use-cases/RegisterCharlaBautizo.use-case';
import { ListCharlaBautizoUseCase } from './application/use-cases/ListCharlaBautizo.use-case';
import { GetCharlaBautizoUseCase } from './application/use-cases/GetCharlaBautizo.use-case';
import { UpdateCharlaBautizoUseCase } from './application/use-cases/UpdateCharlaBautizo.use-case';
import { DeleteCharlaBautizoUseCase } from './application/use-cases/DeleteCharlaBautizo.use-case';

@Module({
    imports: [TypeOrmModule.forFeature([CharlaBautizoEntity])],
    providers: [
        {
            provide: CHARLA_BAUTIZO_REPOSITORY,
            useClass: CharlaBautizoRepositoryImpl,
        },

        // Use cases
        RegisterCharlaBautizoUseCase,
        ListCharlaBautizoUseCase,
        GetCharlaBautizoUseCase,
        UpdateCharlaBautizoUseCase,
        DeleteCharlaBautizoUseCase,
    ],
    controllers: [CharlaBautizoController],
})
export class CharlaBautizoModule { }
