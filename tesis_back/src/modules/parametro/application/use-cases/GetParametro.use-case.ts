import { Inject, Injectable } from '@nestjs/common';
import { Parametro } from '../../domain/entities/Parametro';
import type { ParametroRepository } from '../../domain/repositories/ParametroRepository';
import { PARAMETRO_REPOSITORY } from '../../domain/repositories/ParametroRepository';

@Injectable()
export class GetParametroUseCase {
  constructor(
    @Inject(PARAMETRO_REPOSITORY)
    private readonly parametroRepo: ParametroRepository,
  ) { }

  async execute(id: number): Promise<Parametro | null> {
    return await this.parametroRepo.buscarPorId(id);
  }
}
