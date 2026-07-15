import { Inject, Injectable } from '@nestjs/common';
import type { AvisoRepository } from '../../domain/repositories/AvisoRepository';
import { AVISO_REPOSITORY } from '../../domain/repositories/AvisoRepository';

@Injectable()
export class DeleteAvisoUseCase {
  constructor(
    @Inject(AVISO_REPOSITORY)
    private readonly avisoRepo: AvisoRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.avisoRepo.eliminar(id);
  }
}
