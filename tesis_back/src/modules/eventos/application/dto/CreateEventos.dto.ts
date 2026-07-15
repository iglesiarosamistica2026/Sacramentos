import {
  IsString,
  IsNotEmpty,
  IsDateString,
  IsOptional,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class CreateEventosDto {

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.TIPO_EVENTO })
  tipo_evento: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsNotEmpty({ message: MSG.REQUIRED.FECHA })
  fecha_evento: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.HORA_EVENTO })
  hora_evento: string;

  @IsString()
  @IsNotEmpty({ message: MSG.REQUIRED.ESTADO })
  estado: string;

  @IsString()
  @IsOptional()
  grupo?: string;
}
