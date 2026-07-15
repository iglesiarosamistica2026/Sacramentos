import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
} from 'class-validator';

export class CreateParametroDto {

  @IsString()
  @IsNotEmpty()
  tipos: string;

  @IsString()
  @IsOptional()
  codigo: string;

  @IsString()
  @IsNotEmpty()
  descripcion: string;

  @IsNumber()
  @IsOptional()
  gcp: number;

  @IsNumber()
  @IsOptional()
  gsm: number;

  @IsNumber()
  @IsOptional()
  cupo: number;
}
