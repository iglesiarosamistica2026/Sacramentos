import {
  IsString,
  IsOptional,
  IsDateString,
} from 'class-validator';
import { MSG } from 'src/shared/messages/validation.messages';

export class UpdateEventosDto {

  @IsString()
  @IsOptional()
  tipo_evento?: string;

  @IsDateString({}, { message: MSG.FORMAT.DATE })
  @IsOptional()
  fecha_evento?: string;

  @IsString()
  @IsOptional()
  hora_evento?: string;

  @IsString()
  @IsOptional()
  estado?: string;

  @IsString()
  @IsOptional()
  grupo?: string;
}
