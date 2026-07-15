import { IsNotEmpty, IsEmail, IsDateString, IsOptional } from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreateFeligresDto {

  @IsNotEmpty({ message: MSG.REQUIRED.CEDULA })
  cedula: string;

  @IsNotEmpty({ message: MSG.REQUIRED.NOMBRES })
  nombres: string;

  @IsNotEmpty({ message: MSG.REQUIRED.APELLIDOS })
  apellidos: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA_NAC })
  fecha_nacimiento: string;

  @IsNotEmpty({ message: MSG.REQUIRED.CIUDAD_NAC })
  ciudad_nacimiento: string;

  @IsNotEmpty({ message: MSG.REQUIRED.DOMICILIO })
  domicilio: string;

  @IsNotEmpty({ message: 'El correo es obligatorio' })
  @IsEmail({}, { message: MSG.FORMAT.EMAIL })
  correo: string;

  @IsOptional()
  localidad_Nacimiento: string;

  @IsNotEmpty({ message: 'El sexo es obligatorio' })
  sexo: string;

  @IsNotEmpty({ message: 'La nacionalidad es obligatoria' })
  nacionalidad: string;
}
