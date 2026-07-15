import { Module } from '@nestjs/common';
import { EventosController } from './presentation/controllers/eventos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventosEntity } from './infrastructure/persistence/entities/eventos.entity';
import { EVENTOS_REPOSITORY } from './domain/repositories/EventosRepository';
import { EventosRepositoryImpl } from './infrastructure/eventos.repository.impl';
import { DeleteEventosUseCase } from './application/use-cases/DeleteEventos.use-case';
import { UpdateEventosUseCase } from './application/use-cases/UpdateEventos.use-case';
import { GetEventosUseCase } from './application/use-cases/GetEventos.use-case';
import { ListEventosUseCase } from './application/use-cases/ListEventos.use-case';
import { RegisterEventosUseCase } from './application/use-cases/RegisterEventos.use-case';

@Module({
  imports: [TypeOrmModule.forFeature([EventosEntity])],
  providers: [
    {
      provide: EVENTOS_REPOSITORY,
      useClass: EventosRepositoryImpl,
    },

    RegisterEventosUseCase,
    ListEventosUseCase,
    GetEventosUseCase,
    UpdateEventosUseCase,
    DeleteEventosUseCase,
  ],
  controllers: [EventosController]
})
export class EventosModule { }
