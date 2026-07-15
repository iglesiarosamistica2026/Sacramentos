import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AvisoController } from './presentation/aviso.controller';
import { AvisoEntity } from './infrastructure/persistence/entities/aviso.entity';

import { AVISO_REPOSITORY } from './domain/repositories/AvisoRepository';
import { AvisoRepositoryImpl } from './infrastructure/aviso.repository.impl';

// Use cases
import { RegisterAvisoUseCase } from './application/use-cases/RegisterAviso.use-case';
import { ListAvisoUseCase } from './application/use-cases/ListAviso.use-case';
import { GetAvisoUseCase } from './application/use-cases/GetAviso.use-case';
import { UpdateAvisoUseCase } from './application/use-cases/UpdateAviso.use-case';
import { DeleteAvisoUseCase } from './application/use-cases/DeleteAviso.use-case';

@Module({
    imports: [TypeOrmModule.forFeature([AvisoEntity])],
    providers: [
        {
            provide: AVISO_REPOSITORY,
            useClass: AvisoRepositoryImpl,
        },

        // Use cases
        RegisterAvisoUseCase,
        ListAvisoUseCase,
        GetAvisoUseCase,
        UpdateAvisoUseCase,
        DeleteAvisoUseCase,
    ],
    controllers: [AvisoController],
})
export class AvisoModule { }
