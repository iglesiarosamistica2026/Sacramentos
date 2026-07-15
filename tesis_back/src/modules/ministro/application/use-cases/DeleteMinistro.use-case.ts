import { Inject, Injectable } from '@nestjs/common';
import type { MinistroRepository } from '../../domain/repositories/MinistroRepository';
import { MINISTRO_REPOSITORY } from '../../domain/repositories/MinistroRepository';

@Injectable()
export class DeleteMinistroUseCase {
  constructor(
    @Inject(MINISTRO_REPOSITORY)
    private readonly ministroRepo: MinistroRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.ministroRepo.eliminar(id);
  }
}
