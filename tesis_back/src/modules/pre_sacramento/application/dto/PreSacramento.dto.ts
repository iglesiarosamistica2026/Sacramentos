import { PreSacramento } from "../../domain/entities/PreSacramento";

export class PreSacramentoDto {

  id: number;
  fecha: Date;
  tipo_sacramento: string;
  persona_sacramento: number;
  vicario_parroquial: string | null;
  vicario_episcopal: string | null;

  static fromDomain(p: PreSacramento): PreSacramentoDto {
    const dto = new PreSacramentoDto();

    dto.id = p.id;
    dto.fecha = p.fecha;
    dto.tipo_sacramento = p.tipo_sacramento;
    dto.persona_sacramento = p.persona_sacramento;
    dto.vicario_parroquial = p.vicario_parroquial;
    dto.vicario_episcopal = p.vicario_episcopal;

    return dto;
  }
}

