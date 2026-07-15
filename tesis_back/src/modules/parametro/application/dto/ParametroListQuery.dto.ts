import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class ParametroListQueryDto {
    @IsOptional()
    @IsString()
    tipos?: string;

    @IsOptional()
    @IsString()
    codigo?: string;

    @IsOptional()
    @IsString()
    descripcion?: string;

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
    gsm?: number;

}
