import { Inject, Injectable } from '@nestjs/common';
import { Parametro } from '../../domain/entities/Parametro';
import type { ParametroRepository } from '../../domain/repositories/ParametroRepository';
import { PARAMETRO_REPOSITORY } from '../../domain/repositories/ParametroRepository';
import { ParametroFilters } from '../../domain/entities/ParametroFilters';

@Injectable()
export class ListParametroUseCase {
  constructor(
    @Inject(PARAMETRO_REPOSITORY)
    private readonly parametroRepo: ParametroRepository,
  ) { }

  async execute(
    filtros?: ParametroFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Parametro[]; total: number }> {

    return await this.parametroRepo.listar(filtros, page, limit);
  }
}
