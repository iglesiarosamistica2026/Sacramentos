import { Module } from '@nestjs/common';
import { FeligresController } from './presentation/controllers/feligres.controller';
import { FeligresRepositoryImpl } from './infrastructure/feligres.repository.impl';
import { RegisterFeligresUseCase } from './application/use-cases/RegisterFeligres.use-case';
import { ListFeligresUseCase } from './application/use-cases/ListFeligres.use-case';
import { GetFeligresUseCase } from './application/use-cases/GetFeligres.use-case';
import { UpdateFeligresUseCase } from './application/use-cases/UpdateFeligres.use-case';
import { DeleteFeligresUseCase } from './application/use-cases/DeleteFeligres.use-case';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeligresEntity } from './infrastructure/persistence/entities/feligres.entity';
import { FELIGRES_REPOSITORY } from './domain/repositories/FeligresRepository';

@Module({
  imports: [TypeOrmModule.forFeature([FeligresEntity])],
  providers: [
    {
      provide: FELIGRES_REPOSITORY,
      useClass: FeligresRepositoryImpl,
    },
    RegisterFeligresUseCase,
    ListFeligresUseCase,
    GetFeligresUseCase,
    UpdateFeligresUseCase,
    DeleteFeligresUseCase,
  ],
  controllers: [FeligresController]
})
export class FeligresModule { }
