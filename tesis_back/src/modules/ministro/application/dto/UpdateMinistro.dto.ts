import { IsOptional, IsEmail, IsDateString } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdateMinistroDto {

  @IsOptional()
  nombres?: string;

  @IsOptional()
  apellidos?: string;

  @IsOptional()
  tipo_ministro?: string;

  @IsOptional()
  @IsDateString({}, { message: MSG.FORMAT.DATE })
  fecha_nacimiento?: string;

  @IsOptional()
  telefono?: string;

  @IsOptional()
  @IsEmail({}, { message: MSG.FORMAT.EMAIL })
  correo?: string;

  @IsOptional()
  firma?: string;

  @IsOptional()
  parroquia?: string;
}
