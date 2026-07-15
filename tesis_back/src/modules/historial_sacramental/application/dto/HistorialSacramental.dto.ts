import { HistorialSacramental } from "../../domain/entities/HistorialSacramental";

export class HistorialSacramentalDto {

  id: number;
  tipo_sacramento: string;
  fecha_sacramento: string;
  lugar_sacramento: string | null;
  ministro_sacramento: number | null;
  ciudad_sacramento: string | null;
  provincia_sacramento: string | null;
  persona_sacramento1: number | null;
  padre1: number | null;
  madre1: number | null;
  padrino1: number | null;
  padrino2: number | null;
  madrina1: number | null;
  madrina2: number | null;
  testigo1: number | null;
  testigo2: number | null;
  persona_sacramento2: number | null;
  padre2: number | null;
  madre2: number | null;
  anio: string | null;
  tomo: string | null;
  pagina: string | null;
  acta: string | null;
  numero: string | null;
  lugar_reg_civil: string | null;
  tomo_p: string | null;
  pagina_p: string | null;
  detalle_nm: string | null;
  fecha_nm: string | null;
  lugar_nm: string | null;
  vicario_episcopal: string | null;
  vicario_parroquial: string | null;

  static fromDomain(h: HistorialSacramental): HistorialSacramentalDto {
    const dto = new HistorialSacramentalDto();

    dto.id = h.id;
    dto.tipo_sacramento = h.tipo_sacramento;
    dto.fecha_sacramento = h.fecha_sacramento;
    dto.lugar_sacramento = h.lugar_sacramento;
    dto.ministro_sacramento = h.ministro_sacramento;
    dto.ciudad_sacramento = h.ciudad_sacramento;
    dto.provincia_sacramento = h.provincia_sacramento;
    dto.persona_sacramento1 = h.persona_sacramento1;
    dto.padre1 = h.padre1;
    dto.madre1 = h.madre1;
    dto.padrino1 = h.padrino1;
    dto.padrino2 = h.padrino2;
    dto.madrina1 = h.madrina1;
    dto.madrina2 = h.madrina2;
    dto.testigo1 = h.testigo1;
    dto.testigo2 = h.testigo2;
    dto.persona_sacramento2 = h.persona_sacramento2;
    dto.padre2 = h.padre2;
    dto.madre2 = h.madre2;
    dto.anio = h.anio;
    dto.tomo = h.tomo;
    dto.pagina = h.pagina;
    dto.acta = h.acta;
    dto.numero = h.numero;
    dto.lugar_reg_civil = h.lugar_reg_civil;
    dto.tomo_p = h.tomo_p;
    dto.pagina_p = h.pagina_p;
    dto.detalle_nm = h.detalle_nm;
    dto.fecha_nm = h.fecha_nm;
    dto.lugar_nm = h.lugar_nm;
    dto.vicario_episcopal = h.vicario_episcopal;
    dto.vicario_parroquial = h.vicario_parroquial;

    return dto;
  }
}
