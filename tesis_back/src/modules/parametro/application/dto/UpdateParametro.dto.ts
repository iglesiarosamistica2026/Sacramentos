import {
  IsString,
  IsOptional,
  IsNumber,
} from 'class-validator';

export class UpdateParametroDto {

  @IsString()
  @IsOptional()
  tipos?: string;

  @IsString()
  @IsOptional()
  codigo?: string;

  @IsString()
  @IsOptional()
  descripcion?: string;

  @IsNumber()
  @IsOptional()
  gcp?: number;

  @IsNumber()
  @IsOptional()
  gsm?: number;

  @IsNumber()
  @IsOptional()
  cupo?: number;
}
