import { Inject, Injectable } from '@nestjs/common';
import type { EventosRepository } from '../../domain/repositories/EventosRepository';
import { EVENTOS_REPOSITORY } from '../../domain/repositories/EventosRepository';
import { UpdateEventosDto } from '../dto/UpdateEventos.dto';

@Injectable()
export class UpdateEventosUseCase {
  constructor(
    @Inject(EVENTOS_REPOSITORY)
    private readonly eventosRepo: EventosRepository,
  ) { }

  async execute(id: number, payload: UpdateEventosDto): Promise<void> {
    const evento = await this.eventosRepo.buscarPorId(id);
    if (!evento) throw new Error('Evento no encontrado');

    evento.actualizarDatos(
      payload.tipo_evento ?? undefined,
      payload.fecha_evento ? new Date(payload.fecha_evento) : undefined,
      payload.hora_evento ?? undefined,
      payload.estado ?? undefined,
      payload.grupo ?? undefined,
    );

    await this.eventosRepo.actualizar(evento);
  }
}
