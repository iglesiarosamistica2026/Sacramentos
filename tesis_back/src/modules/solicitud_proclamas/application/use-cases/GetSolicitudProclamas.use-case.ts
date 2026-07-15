import { Inject, Injectable } from '@nestjs/common';
import { SolicitudProclamas } from '../../domain/entities/SolicitudProclamas';
import type { SolicitudProclamasRepository } from '../../domain/repositories/SolicitudProclamasRepository';
import { SOLICITUD_PROCLAMAS_REPOSITORY } from '../../domain/repositories/SolicitudProclamasRepository';

@Injectable()
export class GetSolicitudProclamasUseCase {
  constructor(
    @Inject(SOLICITUD_PROCLAMAS_REPOSITORY)
    private readonly solicitudRepo: SolicitudProclamasRepository,
  ) { }

  async execute(id: number): Promise<SolicitudProclamas | null> {
    return await this.solicitudRepo.buscarPorId(id);
  }
}
