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

import { RegisterIntencionUseCase } from '../../application/use-cases/RegisterIntencion.use-case';
import { ListIntencionUseCase } from '../../application/use-cases/ListIntencion.use-case';
import { GetIntencionUseCase } from '../../application/use-cases/GetIntencion.use-case';
import { DeleteIntencionUseCase } from '../../application/use-cases/DeleteIntencion.use-case';

import { CreateIntencionDto } from '../../application/dto/CreateIntencion.dto';
import { UpdateIntencionDto } from '../../application/dto/UpdateIntencion.dto';
import { IntencionDto } from '../../application/dto/Intencion.dto';
import { UpdateIntencionUseCase } from '../../application/use-cases/UpdateIntencion.use-case';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { IntencionListQueryDto } from '../../application/dto/IntencionListQuery.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';

@Controller('intencion')
@UseGuards(JwtAuthGuard)
export class IntencionController {
    constructor(
        private readonly registerIntencionUseCase: RegisterIntencionUseCase,
        private readonly listIntencionUseCase: ListIntencionUseCase,
        private readonly getIntencionUseCase: GetIntencionUseCase,
        private readonly updateIntencionUseCase: UpdateIntencionUseCase,
        private readonly deleteIntencionUseCase: DeleteIntencionUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreateIntencionDto): Promise<IntencionDto> {
        const intencion = await this.registerIntencionUseCase.execute(payload);
        return IntencionDto.fromDomain(intencion);
    }


    @Get()
    @ApiQuery({ name: 'fechaInicio', required: false })
    @ApiQuery({ name: 'fechaFin', required: false })
    @ApiQuery({ name: 'motivo_misa', required: false })
    @ApiQuery({ name: 'horario_misa', required: false })
    @ApiQuery({ name: 'persona_ofrece', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }))
    async listar(
        @Query() query: IntencionListQueryDto,
    ): Promise<PaginatedResponse<IntencionDto>> {

        const filtros =
            query.fechaInicio || query.fechaFin || query.motivo_misa || query.horario_misa || query.persona_ofrece
                ? {
                    fechaInicio: query.fechaInicio,
                    fechaFin: query.fechaFin,
                    motivo_misa: query.motivo_misa,
                    horario_misa: query.horario_misa,
                    persona_ofrece: query.persona_ofrece,
                }
                : undefined;

        const result = await this.listIntencionUseCase.execute(filtros, query.page, query.limit);

        return {
            data: result.data.map(i => IntencionDto.fromDomain(i)),
            total: result.total,
            page: query.page,
            limit: query.limit
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<IntencionDto> {
        const intencion = await this.getIntencionUseCase.execute(Number(id));
        if (!intencion) throw new NotFoundException('Intención no encontrada');
        return IntencionDto.fromDomain(intencion);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateIntencionDto,
    ): Promise<void> {
        await this.updateIntencionUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteIntencionUseCase.execute(Number(id));
    }
}
