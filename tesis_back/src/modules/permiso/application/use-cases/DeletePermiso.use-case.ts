import { Inject, Injectable } from '@nestjs/common';
import type { PermisoRepository } from '../../domain/repositories/PermisoRepository';
import { PERMISO_REPOSITORY } from '../../domain/repositories/PermisoRepository';

@Injectable()
export class DeletePermisoUseCase {
  constructor(
    @Inject(PERMISO_REPOSITORY)
    private readonly permisoRepo: PermisoRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.permisoRepo.eliminar(id);
  }
}
