import { Permiso } from "../../domain/entities/Permiso";

export class PermisoDto {

  id: number;
  tipo_sacramento: string;
  fecha_permiso: Date;
  parroquia_destino: string | null;
  parroco_destino: number | null;
  persona_sacramento1: number | null;
  padre1: number | null;
  madre1: number | null;
  persona_sacramento2: number | null;
  observacion: string | null;
  vicario_parroquial: string | null;
  vicario_episcopal: string | null;

  static fromDomain(p: Permiso): PermisoDto {
    const dto = new PermisoDto();

    dto.id = p.id;
    dto.tipo_sacramento = p.tipo_sacramento;
    dto.fecha_permiso = p.fecha_permiso;
    dto.parroquia_destino = p.parroquia_destino;
    dto.parroco_destino = p.parroco_destino;
    dto.persona_sacramento1 = p.persona_sacramento1;
    dto.padre1 = p.padre1;
    dto.madre1 = p.madre1;
    dto.persona_sacramento2 = p.persona_sacramento2;
    dto.observacion = p.observacion;
    dto.vicario_parroquial = p.vicario_parroquial;
    dto.vicario_episcopal = p.vicario_episcopal;

    return dto;
  }
}
