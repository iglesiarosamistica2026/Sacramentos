import { Parametro } from "../../domain/entities/Parametro";

export class ParametroDto {

  id: number;
  tipos: string;
  codigo: string;
  descripcion: string;
  gcp: number | null;
  gsm: number | null;
  cupo: number | null;

  static fromDomain(p: Parametro): ParametroDto {
    const dto = new ParametroDto();

    dto.id = p.id;
    dto.tipos = p.tipos;
    dto.codigo = p.codigo;
    dto.descripcion = p.descripcion;
    dto.gcp = p.gcp;
    dto.gsm = p.gsm;
    dto.cupo = p.cupo;

    return dto;
  }
}
