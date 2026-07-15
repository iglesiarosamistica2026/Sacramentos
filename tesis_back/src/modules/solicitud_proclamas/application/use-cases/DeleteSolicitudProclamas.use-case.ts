import { Inject, Injectable } from '@nestjs/common';
import type { SolicitudProclamasRepository } from '../../domain/repositories/SolicitudProclamasRepository';
import { SOLICITUD_PROCLAMAS_REPOSITORY } from '../../domain/repositories/SolicitudProclamasRepository';

@Injectable()
export class DeleteSolicitudProclamasUseCase {
  constructor(
    @Inject(SOLICITUD_PROCLAMAS_REPOSITORY)
    private readonly solicitudRepo: SolicitudProclamasRepository,
  ) { }

  async execute(id: number): Promise<void> {
    await this.solicitudRepo.eliminar(id);
  }
}
