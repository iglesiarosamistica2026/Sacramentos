import { Inject, Injectable } from '@nestjs/common';
import { Permiso } from '../../domain/entities/Permiso';
import type { PermisoRepository } from '../../domain/repositories/PermisoRepository';
import { PERMISO_REPOSITORY } from '../../domain/repositories/PermisoRepository';

@Injectable()
export class GetPermisoUseCase {
  constructor(
    @Inject(PERMISO_REPOSITORY)
    private readonly permisoRepo: PermisoRepository,
  ) { }

  async execute(id: number): Promise<Permiso | null> {
    return await this.permisoRepo.buscarPorId(id);
  }
}
