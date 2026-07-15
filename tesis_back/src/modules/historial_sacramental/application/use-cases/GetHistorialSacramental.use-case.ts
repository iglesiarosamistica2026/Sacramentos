import { Inject, Injectable } from '@nestjs/common';
import { HistorialSacramental } from '../../domain/entities/HistorialSacramental';
import type { HistorialSacramentalRepository } from '../../domain/repositories/HistorialSacramentalRepository';
import { HISTORIAL_SACRAMENTAL_REPOSITORY } from '../../domain/repositories/HistorialSacramentalRepository';

@Injectable()
export class GetHistorialSacramentalUseCase {
  constructor(
    @Inject(HISTORIAL_SACRAMENTAL_REPOSITORY)
    private readonly historialRepo: HistorialSacramentalRepository,
  ) { }

  async execute(id: number): Promise<HistorialSacramental | null> {
    return await this.historialRepo.buscarPorId(id);
  }
}
