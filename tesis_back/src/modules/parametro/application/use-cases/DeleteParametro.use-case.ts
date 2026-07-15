import { Inject, Injectable } from '@nestjs/common';
import type { ParametroRepository } from '../../domain/repositories/ParametroRepository';
import { PARAMETRO_REPOSITORY } from '../../domain/repositories/ParametroRepository';

@Injectable()
export class DeleteParametroUseCase {
  constructor(
    @Inject(PARAMETRO_REPOSITORY)
    private readonly parametroRepo: ParametroRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.parametroRepo.eliminar(id);
  }
}
