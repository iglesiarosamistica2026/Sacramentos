import { Inject, Injectable } from '@nestjs/common';
import { PreSacramento } from '../../domain/entities/PreSacramento';
import type { PreSacramentoRepository } from '../../domain/repositories/PreSacramentoRepository';
import { PRE_SACRAMENTO_REPOSITORY } from '../../domain/repositories/PreSacramentoRepository';
import { PreSacramentoFilters } from '../../domain/entities/PreSacramentoFilters';

@Injectable()
export class ListPreSacramentoUseCase {
  constructor(
    @Inject(PRE_SACRAMENTO_REPOSITORY)
    private readonly preSacramentoRepo: PreSacramentoRepository,
  ) { }

  async execute(
    filtros?: PreSacramentoFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: PreSacramento[]; total: number }> {

    return await this.preSacramentoRepo.listar(filtros, page, limit);
  }
}
