import { Inject, Injectable } from '@nestjs/common';
import type { EventosRepository } from '../../domain/repositories/EventosRepository';
import { EVENTOS_REPOSITORY } from '../../domain/repositories/EventosRepository';

@Injectable()
export class DeleteEventosUseCase {
  constructor(
    @Inject(EVENTOS_REPOSITORY)
    private readonly eventosRepo: EventosRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.eventosRepo.eliminar(id);
  }
}
