import { Ministro } from "../../domain/entities/Ministro";

export class MinistroDto {

  id: number;
  nombres: string;
  apellidos: string;
  tipo_ministro: string;
  fecha_nacimiento: string;
  telefono: string;
  correo: string;
  firma: string | null;
  parroquia: string;

  static fromDomain(m: Ministro): MinistroDto {
    const dto = new MinistroDto();

    dto.id = m.id;
    dto.nombres = m.nombres;
    dto.apellidos = m.apellidos;
    dto.tipo_ministro = m.tipo_ministro;
    dto.fecha_nacimiento = m.fecha_nacimiento;
    dto.telefono = m.telefono;
    dto.correo = m.correo;
    dto.firma = m.firma;
    dto.parroquia = m.parroquia;

    return dto;
  }
}
