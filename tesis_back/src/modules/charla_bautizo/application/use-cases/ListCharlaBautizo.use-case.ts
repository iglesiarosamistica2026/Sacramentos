import { Inject, Injectable } from '@nestjs/common';
import { CharlaBautizo } from '../../domain/entities/CharlaBautizo';
import type { CharlaBautizoRepository } from '../../domain/repositories/CharlaBautizoRepository';
import { CHARLA_BAUTIZO_REPOSITORY } from '../../domain/repositories/CharlaBautizoRepository';
import { CharlaBautizoFilters } from '../../domain/entities/CharlaBautizoFilters';

@Injectable()
export class ListCharlaBautizoUseCase {
  constructor(
    @Inject(CHARLA_BAUTIZO_REPOSITORY)
    private readonly charlaBautizoRepo: CharlaBautizoRepository,
  ) { }

  async execute(
    filtros?: CharlaBautizoFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: CharlaBautizo[]; total: number }> {

    return this.charlaBautizoRepo.listar(filtros, page, limit);
  }
}
