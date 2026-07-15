import { IsNotEmpty, IsEmail, IsDateString, IsOptional } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreateMinistroDto {

  @IsNotEmpty({ message: MSG.REQUIRED.NOMBRES })
  nombres: string;

  @IsNotEmpty({ message: MSG.REQUIRED.APELLIDOS })
  apellidos: string;

  @IsNotEmpty({ message: MSG.REQUIRED.TIPO_MINISTRO })
  tipo_ministro: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA_NAC })
  fecha_nacimiento: string;

  @IsNotEmpty({ message: MSG.REQUIRED.TELEFONO })
  telefono: string;

  @IsNotEmpty({ message: 'El correo es obligatorio' })
  @IsEmail({}, { message: MSG.FORMAT.EMAIL })
  correo: string;

  @IsOptional()
  firma: string;

  @IsNotEmpty({ message: MSG.REQUIRED.PARROQUIA })
  parroquia: string;
}
