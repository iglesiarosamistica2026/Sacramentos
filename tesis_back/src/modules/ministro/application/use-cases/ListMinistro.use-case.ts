import { Inject, Injectable } from '@nestjs/common';
import { Ministro } from '../../domain/entities/Ministro';
import type { MinistroRepository } from '../../domain/repositories/MinistroRepository';
import { MINISTRO_REPOSITORY } from '../../domain/repositories/MinistroRepository';
import { MinistroFilters } from '../../domain/entities/MinistroFilters';

@Injectable()
export class ListMinistroUseCase {
  constructor(
    @Inject(MINISTRO_REPOSITORY)
    private readonly ministroRepo: MinistroRepository,
  ) { }

  async execute(
    filtros?: MinistroFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Ministro[]; total: number }> {

    return await this.ministroRepo.listar(filtros, page, limit);
  }

}
