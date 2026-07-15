import { Inject, Injectable } from '@nestjs/common';
import type { IntencionRepository } from '../../domain/repositories/IntencionRepository';
import { INTENCION_REPOSITORY } from '../../domain/repositories/IntencionRepository';
import { Intencion } from '../../domain/entities/Intencion';

@Injectable()
export class GetIntencionUseCase {
  constructor(
    @Inject(INTENCION_REPOSITORY)
    private readonly intencionRepo: IntencionRepository,
  ) { }
  async execute(id: number): Promise<Intencion | null> {
    return await this.intencionRepo.buscarPorId(id);
  }
}
