import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class HistorialSacramentalListQueryDto {
    @IsOptional()
    @IsString()
    tipo?: string;

    @IsOptional()
    @IsString()
    fechaInicio?: string;

    @IsOptional()
    @IsString()
    fechaFin?: string;

    @IsOptional()
    @IsString()
    feligres?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limit: number = 10;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    personaId?: number;

}
