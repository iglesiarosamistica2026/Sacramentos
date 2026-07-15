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

import { ListHistorialSacramentalUseCase } from '../application/use-cases/ListHistorialSacramental.use-case';
import { RegisterHistorialSacramentalUseCase } from '../application/use-cases/RegisterHistorialSacramental.use-case';
import { GetHistorialSacramentalUseCase } from '../application/use-cases/GetHistorialSacramental.use-case';
import { UpdateHistorialSacramentalUseCase } from '../application/use-cases/UpdateHistorialSacramental.use-case';
import { DeleteHistorialSacramentalUseCase } from '../application/use-cases/DeleteHistorialSacramental.use-case';

import { CreateHistorialSacramentalDto } from '../application/dto/CreateHistorialSacramental.dto';
import { HistorialSacramentalDto } from '../application/dto/HistorialSacramental.dto';
import { UpdateHistorialSacramentalDto } from '../application/dto/UpdateHistorialSacramental.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';
import { HistorialSacramentalListQueryDto } from '../application/dto/HistorialSacramentalListQuery.dto';

@Controller('historial-sacramental')
@UseGuards(JwtAuthGuard)
export class HistorialSacramentalController {
    constructor(
        private readonly registerUseCase: RegisterHistorialSacramentalUseCase,
        private readonly listUseCase: ListHistorialSacramentalUseCase,
        private readonly getUseCase: GetHistorialSacramentalUseCase,
        private readonly updateUseCase: UpdateHistorialSacramentalUseCase,
        private readonly deleteUseCase: DeleteHistorialSacramentalUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreateHistorialSacramentalDto): Promise<HistorialSacramentalDto> {
        const historial = await this.registerUseCase.execute(payload);
        return HistorialSacramentalDto.fromDomain(historial);
    }

    @Get()
    @ApiQuery({ name: 'tipo', required: false })
    @ApiQuery({ name: 'fechaInicio', required: false })
    @ApiQuery({ name: 'fechaFin', required: false })
    @ApiQuery({ name: 'feligres', required: false })
    @ApiQuery({ name: 'personaId', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }))
    async listar(
        @Query() query: HistorialSacramentalListQueryDto,
    ): Promise<PaginatedResponse<HistorialSacramentalDto>> {

        const filtros = (query.tipo || query.fechaInicio || query.fechaFin || query.feligres || query.personaId)
            ? {
                tipo: query.tipo,
                fechaInicio: query.fechaInicio,
                fechaFin: query.fechaFin,
                feligres: query.feligres,
                personaId: query.personaId,
            }
            : undefined;

        const result = await this.listUseCase.execute(filtros, query.page, query.limit);

        return {
            data: result.data.map(h => HistorialSacramentalDto.fromDomain(h)),
            total: result.total,
            page: query.page,
            limit: query.limit
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<HistorialSacramentalDto> {
        const historial = await this.getUseCase.execute(Number(id));
        if (!historial) {
            throw new NotFoundException('Historial sacramental no encontrado');
        }
        return HistorialSacramentalDto.fromDomain(historial);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateHistorialSacramentalDto,
    ): Promise<void> {
        await this.updateUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteUseCase.execute(Number(id));
    }
}
