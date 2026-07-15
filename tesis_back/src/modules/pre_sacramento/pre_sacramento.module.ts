import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PreSacramentoController } from './presentation/pre_sacramento.controller';
import { PreSacramentoEntity } from './infrastructure/persistence/entities/pre_sacramento.entity';

import { PRE_SACRAMENTO_REPOSITORY } from './domain/repositories/PreSacramentoRepository';
import { PreSacramentoRepositoryImpl } from './infrastructure/pre_sacramento.repository.impl';

// Use cases
import { RegisterPreSacramentoUseCase } from './application/use-cases/RegisterPreSacramento.use-case';
import { ListPreSacramentoUseCase } from './application/use-cases/ListPreSacramento.use-case';
import { GetPreSacramentoUseCase } from './application/use-cases/GetPreSacramento.use-case';
import { UpdatePreSacramentoUseCase } from './application/use-cases/UpdatePreSacramento.use-case';
import { DeletePreSacramentoUseCase } from './application/use-cases/DeletePreSacramento.use-case';

@Module({
    imports: [TypeOrmModule.forFeature([PreSacramentoEntity])],
    providers: [
        {
            provide: PRE_SACRAMENTO_REPOSITORY,
            useClass: PreSacramentoRepositoryImpl,
        },

        // Use cases
        RegisterPreSacramentoUseCase,
        ListPreSacramentoUseCase,
        GetPreSacramentoUseCase,
        UpdatePreSacramentoUseCase,
        DeletePreSacramentoUseCase,
    ],
    controllers: [PreSacramentoController],
})
export class PreSacramentoModule { }
