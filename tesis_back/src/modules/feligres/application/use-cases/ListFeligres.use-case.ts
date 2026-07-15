import { Inject, Injectable } from '@nestjs/common';
import { Feligres } from '../../domain/entities/Feligres';
import type { FeligresRepository } from '../../domain/repositories/FeligresRepository';
import { FELIGRES_REPOSITORY } from '../../domain/repositories/FeligresRepository';
import { FeligresFilters } from '../../domain/entities/FeligresFilters';

@Injectable()
export class ListFeligresUseCase {
  constructor(
    @Inject(FELIGRES_REPOSITORY)
    private readonly feligresRepo: FeligresRepository,
  ) { }

  async execute(
    filtros?: FeligresFilters,
    page = 1,
    limit = 10
  ): Promise<{ data: Feligres[]; total: number }> {
    return await this.feligresRepo.listar(filtros, page, limit);
  }
}
