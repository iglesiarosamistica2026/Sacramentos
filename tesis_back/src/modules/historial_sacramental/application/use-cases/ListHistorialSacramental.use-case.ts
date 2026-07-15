import { Inject, Injectable } from '@nestjs/common';
import { HistorialSacramental } from '../../domain/entities/HistorialSacramental';
import type { HistorialSacramentalRepository } from '../../domain/repositories/HistorialSacramentalRepository';
import { HISTORIAL_SACRAMENTAL_REPOSITORY } from '../../domain/repositories/HistorialSacramentalRepository';
import { HistorialSacramentalFilters } from '../../domain/entities/HistorialSacramentalFilters';

@Injectable()
export class ListHistorialSacramentalUseCase {
  constructor(
    @Inject(HISTORIAL_SACRAMENTAL_REPOSITORY)
    private readonly historialRepo: HistorialSacramentalRepository,
  ) { }

  async execute(
    filtros?: HistorialSacramentalFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: HistorialSacramental[]; total: number }> {

    return await this.historialRepo.listar(filtros, page, limit);
  }
}
