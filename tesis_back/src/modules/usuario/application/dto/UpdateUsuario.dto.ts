import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdateUsuarioDto {
  @IsString()
  @IsOptional()
  nombre: string;

  @IsEmail({}, { message: MSG.FORMAT.EMAIL })
  @IsOptional()
  correo: string;

  @IsString()
  @IsOptional()
  @MinLength(6, { message: MSG.USUARIO.CONTRASENA_MIN })
  contrasena: string;

  @IsString()
  @IsOptional()
  rol: string

}
