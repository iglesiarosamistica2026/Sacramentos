import { Inject, Injectable } from '@nestjs/common';
import { CreateSolicitudProclamasDto } from '../dto/CreateSolicitudProclamas.dto';
import { SolicitudProclamas } from '../../domain/entities/SolicitudProclamas';
import type { SolicitudProclamasRepository } from '../../domain/repositories/SolicitudProclamasRepository';
import { SOLICITUD_PROCLAMAS_REPOSITORY } from '../../domain/repositories/SolicitudProclamasRepository';

@Injectable()
export class RegisterSolicitudProclamasUseCase {
  constructor(
    @Inject(SOLICITUD_PROCLAMAS_REPOSITORY)
    private readonly solicitudRepo: SolicitudProclamasRepository,
  ) { }

  async execute(payload: CreateSolicitudProclamasDto): Promise<SolicitudProclamas> {
    const nueva = SolicitudProclamas.crear(
      new Date(payload.fecha),
      payload.parroquia,
      payload.novio,
      payload.novia,
      payload.parroco_dirigido,
      payload.vicario_parroquial,
      payload.vicario_episcopal,
    );

    return await this.solicitudRepo.crear(nueva);
  }
}
