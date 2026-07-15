import { CharlaBautizo } from "../../domain/entities/CharlaBautizo";

export class CharlaBautizoDto {

  id: number;
  fecha: Date;
  parroquia: string | null;
  feligres_bautizar: number;
  madre: number | null;
  padre: number | null;
  padrino: number | null;
  madrina: number | null;
  certificado_tipo: string | null;

  vicario_parroquial: string | null;
  vicario_episcopal: string | null;
  observacion: string | null;

  static fromDomain(c: CharlaBautizo): CharlaBautizoDto {
    const dto = new CharlaBautizoDto();

    dto.id = c.id;
    dto.fecha = c.fecha;
    dto.parroquia = c.parroquia;
    dto.feligres_bautizar = c.feligres_bautizar;
    dto.madre = c.madre;
    dto.padre = c.padre;
    dto.padrino = c.padrino;
    dto.madrina = c.madrina;
    dto.certificado_tipo = c.certificado_tipo;

    dto.vicario_parroquial = c.vicario_parroquial;
    dto.vicario_episcopal = c.vicario_episcopal;
    dto.observacion = c.observacion;

    return dto;
  }
}
