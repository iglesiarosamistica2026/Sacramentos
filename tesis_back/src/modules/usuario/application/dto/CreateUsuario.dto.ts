import { IsEmail, IsNotEmpty, IsString, MinLength, IsIn } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreateUsuarioDto {
  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.NOMBRE_USUARIO })
  nombre: string;

  @IsEmail({}, { message: MSG.FORMAT.EMAIL })
  @IsNotEmpty({ message: MSG.REQUIRED.CORREO })
  correo: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.CONTRASENA })
  @MinLength(6, { message: MSG.USUARIO.CONTRASENA_MIN })
  contrasena: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.ROL })
  rol: string;
}
