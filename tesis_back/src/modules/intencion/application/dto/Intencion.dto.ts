import { Intencion } from "../../domain/entities/Intencion";

export class IntencionDto {

  id: number;
  fecha_emision: Date;
  estado: string;
  fecha_misa: Date;
  motivo_misa: string | null;
  persona_ofrece: string | null;
  horario_misa: string | null;
  detalle_misa: string | null;
  valor: number | null;

  static fromDomain(I: Intencion): IntencionDto {
    const dto = new IntencionDto();

    dto.id = I.id;
    dto.fecha_emision = I.fecha_emision;
    dto.estado = I.estado;
    dto.fecha_misa = I.fecha_misa;
    dto.motivo_misa = I.motivo_misa;
    dto.persona_ofrece = I.persona_ofrece;
    dto.horario_misa = I.horario_misa;
    dto.detalle_misa = I.detalle_misa;
    dto.valor = I.valor;

    return dto;
  }
}
