import { Inject, Injectable } from '@nestjs/common';
import { Permiso } from '../../domain/entities/Permiso';
import type { PermisoRepository } from '../../domain/repositories/PermisoRepository';
import { PERMISO_REPOSITORY } from '../../domain/repositories/PermisoRepository';
import { PermisosFilters } from '../../domain/entities/PermisosFilters';

@Injectable()
export class ListPermisoUseCase {
  constructor(
    @Inject(PERMISO_REPOSITORY)
    private readonly permisoRepo: PermisoRepository,
  ) { }

  async execute(
    filtros?: PermisosFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Permiso[]; total: number }> {

    return await this.permisoRepo.listar(filtros, page, limit);
  }
}
