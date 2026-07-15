import {
    Body,
    Controller,
    Delete,
    Get,
    NotFoundException,
    Param,
    Post,
    Put,
    Query,
    UseGuards,
    UsePipes,
    ValidationPipe,
} from '@nestjs/common';

import { ListParametroUseCase } from '../application/use-cases/ListParametro.use-case';
import { RegisterParametroUseCase } from '../application/use-cases/RegisterParametro.use-case';
import { GetParametroUseCase } from '../application/use-cases/GetParametro.use-case';
import { UpdateParametroUseCase } from '../application/use-cases/UpdateParametro.use-case';
import { DeleteParametroUseCase } from '../application/use-cases/DeleteParametro.use-case';

import { CreateParametroDto } from '../application/dto/CreateParametro.dto';
import { ParametroDto } from '../application/dto/Parametro.dto';
import { UpdateParametroDto } from '../application/dto/UpdateParametro.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { ParametroListQueryDto } from '../application/dto/ParametroListQuery.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';

@Controller('parametro')
@UseGuards(JwtAuthGuard)
export class ParametroController {
    constructor(
        private readonly registerParametroUseCase: RegisterParametroUseCase,
        private readonly listParametroUseCase: ListParametroUseCase,
        private readonly getParametroUseCase: GetParametroUseCase,
        private readonly updateParametroUseCase: UpdateParametroUseCase,
        private readonly deleteParametroUseCase: DeleteParametroUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreateParametroDto): Promise<ParametroDto> {
        const parametro = await this.registerParametroUseCase.execute(payload);
        return ParametroDto.fromDomain(parametro);
    }

    @Get()
    @ApiQuery({ name: 'tipos', required: false })
    @ApiQuery({ name: 'codigo', required: false })
    @ApiQuery({ name: 'descripcion', required: false })
    @ApiQuery({ name: 'gsm', required: false, type: Number })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }))
    async listar(
        @Query() query: ParametroListQueryDto,
    ): Promise<PaginatedResponse<ParametroDto>> {


        const filtros =
            (query.tipos || query.codigo || query.descripcion || query.gsm !== undefined)
                ? {
                    tipos: query.tipos,
                    codigo: query.codigo,
                    descripcion: query.descripcion,
                    gsm: query.gsm,
                }
                : undefined;

        const result = await this.listParametroUseCase.execute(
            filtros,
            query.page,
            query.limit,
        );
        return {
            data: result.data.map(p => ParametroDto.fromDomain(p)),
            total: result.total,
            page: query.page,
            limit: query.limit,
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<ParametroDto> {
        const parametro = await this.getParametroUseCase.execute(Number(id));
        if (!parametro) {
            throw new NotFoundException('Parámetro no encontrado');
        }
        return ParametroDto.fromDomain(parametro);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateParametroDto,
    ): Promise<void> {
        await this.updateParametroUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteParametroUseCase.execute(Number(id));
    }
}
