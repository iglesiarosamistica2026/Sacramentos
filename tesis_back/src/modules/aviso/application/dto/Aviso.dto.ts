import { Aviso } from "../../domain/entities/Aviso";

export class AvisoDto {

  id: number;
  tipo_sacramento: string;
  fecha_aviso: Date;
  parroquia_destino: string | null;
  persona_sacramento1: number | null;
  padre1: number | null;
  madre1: number | null;
  persona_sacramento2: number | null;
  vicario_parroquial: string | null;
  vicario_episcopal: string | null;

  static fromDomain(a: Aviso): AvisoDto {
    const dto = new AvisoDto();

    dto.id = a.id;
    dto.tipo_sacramento = a.tipo_sacramento;
    dto.fecha_aviso = a.fecha_aviso;
    dto.parroquia_destino = a.parroquia_destino;
    dto.persona_sacramento1 = a.persona_sacramento1;
    dto.padre1 = a.padre1;
    dto.madre1 = a.madre1;
    dto.persona_sacramento2 = a.persona_sacramento2;
    dto.vicario_parroquial = a.vicario_parroquial;
    dto.vicario_episcopal = a.vicario_episcopal;

    return dto;
  }
}
