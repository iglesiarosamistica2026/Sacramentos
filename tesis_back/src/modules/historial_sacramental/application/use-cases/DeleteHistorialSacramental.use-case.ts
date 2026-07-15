import { Inject, Injectable } from '@nestjs/common';
import type { HistorialSacramentalRepository } from '../../domain/repositories/HistorialSacramentalRepository';
import { HISTORIAL_SACRAMENTAL_REPOSITORY } from '../../domain/repositories/HistorialSacramentalRepository';

@Injectable()
export class DeleteHistorialSacramentalUseCase {
  constructor(
    @Inject(HISTORIAL_SACRAMENTAL_REPOSITORY)
    private readonly historialRepo: HistorialSacramentalRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.historialRepo.eliminar(id);
  }
}
