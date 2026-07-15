import { SolicitudProclamas } from "../../domain/entities/SolicitudProclamas";

export class SolicitudProclamasDto {

  id: number;
  fecha: Date;
  parroquia: string | null;
  novio: number;
  novia: number;
  parroco_dirigido: number | null;
  vicario_parroquial: string | null;
  vicario_episcopal: string | null;

  static fromDomain(s: SolicitudProclamas): SolicitudProclamasDto {
    const dto = new SolicitudProclamasDto();

    dto.id = s.id;
    dto.fecha = s.fecha;
    dto.parroquia = s.parroquia;
    dto.novio = s.novio;
    dto.novia = s.novia;
    dto.parroco_dirigido = s.parroco_dirigido;
    dto.vicario_parroquial = s.vicario_parroquial;
    dto.vicario_episcopal = s.vicario_episcopal;

    return dto;
  }
}
