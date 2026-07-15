import { Inject, Injectable } from '@nestjs/common';
import type { IntencionRepository } from '../../domain/repositories/IntencionRepository';
import { INTENCION_REPOSITORY } from '../../domain/repositories/IntencionRepository';
import { Intencion } from '../../domain/entities/Intencion';
import { IntencionFilters } from '../../domain/entities/IntencionFilters';

@Injectable()
export class ListIntencionUseCase {
  constructor(
    @Inject(INTENCION_REPOSITORY)
    private readonly intencionRepo: IntencionRepository,
  ) { }

  async execute(
    filtros?: IntencionFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Intencion[]; total: number }> {

    return this.intencionRepo.listar(filtros, page, limit);
  }
}
