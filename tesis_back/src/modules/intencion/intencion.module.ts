import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntencionEntity } from './infrastructure/persistence/entities/intencion.entity';
import { INTENCION_REPOSITORY } from './domain/repositories/IntencionRepository';
import { IntencionRepositoryImpl } from './infrastructure/intencion.repository.impl';
import { RegisterIntencionUseCase } from './application/use-cases/RegisterIntencion.use-case';
import { ListIntencionUseCase } from './application/use-cases/ListIntencion.use-case';
import { GetIntencionUseCase } from './application/use-cases/GetIntencion.use-case';
import { UpdateIntencionUseCase } from './application/use-cases/UpdateIntencion.use-case';
import { DeleteIntencionUseCase } from './application/use-cases/DeleteIntencion.use-case';
import { IntencionController } from './presentation/controllers/intencion.controller';

@Module({
  imports: [TypeOrmModule.forFeature([IntencionEntity])],
  providers: [
    {
      provide: INTENCION_REPOSITORY,
      useClass: IntencionRepositoryImpl,
    },

    RegisterIntencionUseCase,
    ListIntencionUseCase,
    GetIntencionUseCase,
    UpdateIntencionUseCase,
    DeleteIntencionUseCase
  ],
  controllers: [IntencionController]
})
export class IntencionModule { }
