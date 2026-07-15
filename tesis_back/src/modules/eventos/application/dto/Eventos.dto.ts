import { Eventos } from "../../domain/entities/Eventos";

export class EventosDto {
  id: number;
  tipo_evento: string;
  fecha_evento: Date;
  hora_evento: string;
  estado: string;
  grupo: string | null;

  static fromDomain(e: Eventos): EventosDto {
    const dto = new EventosDto();

    dto.id = e.id;
    dto.tipo_evento = e.tipo_evento;
    dto.fecha_evento = e.fecha_evento;
    dto.hora_evento = e.hora_evento;
    dto.estado = e.estado;
    dto.grupo = e.grupo;

    return dto;
  }
}
