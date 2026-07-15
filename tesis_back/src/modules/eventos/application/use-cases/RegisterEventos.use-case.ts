import { Inject, Injectable } from '@nestjs/common';
import { Eventos } from '../../domain/entities/Eventos';
import type { EventosRepository } from '../../domain/repositories/EventosRepository';
import { EVENTOS_REPOSITORY } from '../../domain/repositories/EventosRepository';
import { CreateEventosDto } from '../dto/CreateEventos.dto';

@Injectable()
export class RegisterEventosUseCase {
  constructor(
    @Inject(EVENTOS_REPOSITORY)
    private readonly eventosRepo: EventosRepository,
  ) { }

  async execute(payload: CreateEventosDto): Promise<Eventos> {

    const nuevo = Eventos.crear(
      payload.tipo_evento,
      new Date(payload.fecha_evento),
      payload.hora_evento,
      payload.estado,
      payload.grupo ?? null,
    );

    return await this.eventosRepo.crear(nuevo);
  }
}