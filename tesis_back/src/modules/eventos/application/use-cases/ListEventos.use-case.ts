import { Inject, Injectable } from '@nestjs/common';
import { Eventos } from '../../domain/entities/Eventos';
import type { EventosRepository } from '../../domain/repositories/EventosRepository';
import { EVENTOS_REPOSITORY } from '../../domain/repositories/EventosRepository';
import { EventoFilters } from '../../domain/entities/EventoFilters';

@Injectable()
export class ListEventosUseCase {
  constructor(
    @Inject(EVENTOS_REPOSITORY)
    private readonly eventosRepo: EventosRepository,
  ) { }

  async execute(
    filtros?: EventoFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Eventos[]; total: number }> {
    return this.eventosRepo.listar(filtros, page, limit);
  }
}
