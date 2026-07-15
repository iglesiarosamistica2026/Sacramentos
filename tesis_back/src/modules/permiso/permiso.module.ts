import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PermisoController } from './presentation/permiso.controller';
import { PermisoEntity } from './infrastructure/persistence/entities/permiso.entity';

import { PERMISO_REPOSITORY } from './domain/repositories/PermisoRepository';
import { PermisoRepositoryImpl } from './infrastructure/permiso.repository.impl';

// Use cases
import { RegisterPermisoUseCase } from './application/use-cases/RegisterPermiso.use-case';
import { ListPermisoUseCase } from './application/use-cases/ListPermiso.use-case';
import { GetPermisoUseCase } from './application/use-cases/GetPermiso.use-case';
import { UpdatePermisoUseCase } from './application/use-cases/UpdatePermiso.use-case';
import { DeletePermisoUseCase } from './application/use-cases/DeletePermiso.use-case';

@Module({
    imports: [TypeOrmModule.forFeature([PermisoEntity])],
    providers: [
        {
            provide: PERMISO_REPOSITORY,
            useClass: PermisoRepositoryImpl,
        },

        // Use cases
        RegisterPermisoUseCase,
        ListPermisoUseCase,
        GetPermisoUseCase,
        UpdatePermisoUseCase,
        DeletePermisoUseCase,
    ],
    controllers: [PermisoController],
})
export class PermisoModule { }
