import { IsOptional, IsEmail, IsDateString } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdateFeligresDto {

  @IsOptional()
  cedula?: string;

  @IsOptional()
  nombres?: string;

  @IsOptional()
  apellidos?: string;

  @IsOptional()
  @IsDateString({}, { message: MSG.FORMAT.DATE })
  fecha_nacimiento?: string;

  @IsOptional()
  ciudad_nacimiento?: string;

  @IsOptional()
  domicilio?: string;

  @IsOptional()
  @IsEmail({}, { message: MSG.FORMAT.EMAIL })
  correo?: string;

  @IsOptional()
  localidad_Nacimiento?: string;

  @IsOptional()
  sexo?: string;

  @IsOptional()
  nacionalidad?: string;
}
