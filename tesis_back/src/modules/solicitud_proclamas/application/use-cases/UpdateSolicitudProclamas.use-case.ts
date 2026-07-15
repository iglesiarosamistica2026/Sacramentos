import { Inject, Injectable } from '@nestjs/common';
import type { SolicitudProclamasRepository } from '../../domain/repositories/SolicitudProclamasRepository';
import { UpdateSolicitudProclamasDto } from '../dto/UpdateSolicitudProclamas.dto';
import { SOLICITUD_PROCLAMAS_REPOSITORY } from '../../domain/repositories/SolicitudProclamasRepository';

@Injectable()
export class UpdateSolicitudProclamasUseCase {
  constructor(
    @Inject(SOLICITUD_PROCLAMAS_REPOSITORY)
    private readonly solicitudRepo: SolicitudProclamasRepository,
  ) { }

  async execute(id: number, payload: UpdateSolicitudProclamasDto): Promise<void> {
    const solicitud = await this.solicitudRepo.buscarPorId(id);
    if (!solicitud) throw new Error('Solicitud de Proclamas no encontrada');

    solicitud.actualizarDatos(
      payload.fecha ? new Date(payload.fecha) : undefined,
      payload.parroquia,
      payload.novio,
      payload.novia,
      payload.parroco_dirigido,
      payload.vicario_parroquial,
      payload.vicario_episcopal,
    );

    await this.solicitudRepo.actualizar(solicitud);
  }
}

