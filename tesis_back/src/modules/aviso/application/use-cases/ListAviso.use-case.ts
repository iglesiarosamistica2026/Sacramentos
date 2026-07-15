import { Inject, Injectable } from '@nestjs/common';
import { Aviso } from '../../domain/entities/Aviso';
import type { AvisoRepository } from '../../domain/repositories/AvisoRepository';
import { AVISO_REPOSITORY } from '../../domain/repositories/AvisoRepository';
import { AvisosFilters } from '../../domain/entities/AvisosFilters';

@Injectable()
export class ListAvisoUseCase {
  constructor(
    @Inject(AVISO_REPOSITORY)
    private readonly avisoRepo: AvisoRepository,
  ) { }

  async execute(
    filtros?: AvisosFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Aviso[]; total: number }> {
    return await this.avisoRepo.listar(filtros, page, limit);
  }
}
