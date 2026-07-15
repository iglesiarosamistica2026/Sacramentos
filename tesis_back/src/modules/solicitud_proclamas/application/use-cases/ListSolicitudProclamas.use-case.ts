import { Inject, Injectable } from '@nestjs/common';
import { SolicitudProclamas } from '../../domain/entities/SolicitudProclamas';
import type { SolicitudProclamasRepository } from '../../domain/repositories/SolicitudProclamasRepository';
import { SOLICITUD_PROCLAMAS_REPOSITORY } from '../../domain/repositories/SolicitudProclamasRepository';
import { SolicitudProclamasFilters } from '../../domain/entities/SolicitudProclamasFilters';

@Injectable()
export class ListSolicitudProclamasUseCase {
  constructor(
    @Inject(SOLICITUD_PROCLAMAS_REPOSITORY)
    private readonly solicitudRepo: SolicitudProclamasRepository,
  ) { }

  async execute(
    filtros?: SolicitudProclamasFilters,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: SolicitudProclamas[]; total: number }> {

    return await this.solicitudRepo.listar(filtros, page, limit);
  }
}
