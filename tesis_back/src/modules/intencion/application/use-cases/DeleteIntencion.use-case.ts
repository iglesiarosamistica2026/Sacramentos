import { Inject, Injectable } from '@nestjs/common';
import type { IntencionRepository } from '../../domain/repositories/IntencionRepository';
import { INTENCION_REPOSITORY } from '../../domain/repositories/IntencionRepository';

@Injectable()
export class DeleteIntencionUseCase {
  constructor(
    @Inject(INTENCION_REPOSITORY)
    private readonly intencionRepo: IntencionRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.intencionRepo.eliminar(id);
  }
}
