import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SolicitudProclamasController } from './presentation/solicitud_proclamas.controller';
import { SolicitudProclamasEntity } from './infrastructure/persistence/entities/solicitud_proclamas.entity';

import { SOLICITUD_PROCLAMAS_REPOSITORY } from './domain/repositories/SolicitudProclamasRepository';
import { SolicitudProclamasRepositoryImpl } from './infrastructure/solicitud_proclamas.repository.impl';

// Use cases
import { RegisterSolicitudProclamasUseCase } from './application/use-cases/RegisterSolicitudProclamas.use-case';
import { ListSolicitudProclamasUseCase } from './application/use-cases/ListSolicitudProclamas.use-case';
import { GetSolicitudProclamasUseCase } from './application/use-cases/GetSolicitudProclamas.use-case';
import { UpdateSolicitudProclamasUseCase } from './application/use-cases/UpdateSolicitudProclamas.use-case';
import { DeleteSolicitudProclamasUseCase } from './application/use-cases/DeleteSolicitudProclamas.use-case';

@Module({
    imports: [TypeOrmModule.forFeature([SolicitudProclamasEntity])],
    providers: [
        {
            provide: SOLICITUD_PROCLAMAS_REPOSITORY,
            useClass: SolicitudProclamasRepositoryImpl,
        },

        // Use cases
        RegisterSolicitudProclamasUseCase,
        ListSolicitudProclamasUseCase,
        GetSolicitudProclamasUseCase,
        UpdateSolicitudProclamasUseCase,
        DeleteSolicitudProclamasUseCase,
    ],
    controllers: [SolicitudProclamasController],
})
export class SolicitudProclamasModule { }
