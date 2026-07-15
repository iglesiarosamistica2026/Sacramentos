import { Feligres } from "../../domain/entities/Feligres";

export class FeligresDto {

  id: number;
  cedula: string;
  nombres: string;
  apellidos: string;
  fecha_nacimiento: string;
  ciudad_nacimiento: string;
  domicilio: string;
  correo: string;
  localidad_Nacimiento: string;
  sexo: string;
  nacionalidad: string;

  static fromDomain(f: Feligres): FeligresDto {
    const dto = new FeligresDto();

    dto.id = f.id;
    dto.cedula = f.cedula;
    dto.nombres = f.nombres;
    dto.apellidos = f.apellidos;
    dto.fecha_nacimiento = f.fecha_nacimiento;
    dto.ciudad_nacimiento = f.ciudad_nacimiento;
    dto.domicilio = f.domicilio;
    dto.correo = f.correo;
    dto.localidad_Nacimiento = f.localidad_Nacimiento;
    dto.sexo = f.sexo;
    dto.nacionalidad = f.nacionalidad;

    return dto;
  }
}
