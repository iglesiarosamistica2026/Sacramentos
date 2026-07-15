import { Inject, Injectable } from '@nestjs/common';
import { Eventos } from '../../domain/entities/Eventos';
import type { EventosRepository } from '../../domain/repositories/EventosRepository';
import { EVENTOS_REPOSITORY } from '../../domain/repositories/EventosRepository';

@Injectable()
export class GetEventosUseCase {
  constructor(
    @Inject(EVENTOS_REPOSITORY)
    private readonly eventosRepo: EventosRepository,
  ) { }

  async execute(id: number): Promise<Eventos | null> {
    return await this.eventosRepo.buscarPorId(id);
  }
}

