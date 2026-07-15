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

import { RegisterEventosUseCase } from '../../application/use-cases/RegisterEventos.use-case';
import { ListEventosUseCase } from '../../application/use-cases/ListEventos.use-case';
import { GetEventosUseCase } from '../../application/use-cases/GetEventos.use-case';
import { UpdateEventosUseCase } from '../../application/use-cases/UpdateEventos.use-case';
import { DeleteEventosUseCase } from '../../application/use-cases/DeleteEventos.use-case';

import { CreateEventosDto } from '../../application/dto/CreateEventos.dto';
import { UpdateEventosDto } from '../../application/dto/UpdateEventos.dto';
import { EventosDto } from '../../application/dto/Eventos.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { EventosListQueryDto } from '../../application/dto/EventosListQuery.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';

@Controller('eventos')
@UseGuards(JwtAuthGuard)
export class EventosController {
    constructor(
        private readonly registerEventosUseCase: RegisterEventosUseCase,
        private readonly listEventosUseCase: ListEventosUseCase,
        private readonly getEventosUseCase: GetEventosUseCase,
        private readonly updateEventosUseCase: UpdateEventosUseCase,
        private readonly deleteEventosUseCase: DeleteEventosUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreateEventosDto): Promise<EventosDto> {
        const evento = await this.registerEventosUseCase.execute(payload);
        return EventosDto.fromDomain(evento);
    }

    @Get()
    @ApiQuery({ name: 'tipo_evento', required: false })
    @ApiQuery({ name: 'fechaInicio', required: false })
    @ApiQuery({ name: 'fechaFin', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }))
    async listar(
        @Query() query: EventosListQueryDto,
    ): Promise<PaginatedResponse<EventosDto>> {

        const filtros =
            query.tipo_evento || query.fechaInicio || query.fechaFin
                ? {
                    tipo_evento: query.tipo_evento,
                    fechaInicio: query.fechaInicio,
                    fechaFin: query.fechaFin,
                }
                : undefined;

        const result = await this.listEventosUseCase.execute(filtros, query.page, query.limit);

        return {
            data: result.data.map(e => EventosDto.fromDomain(e)),
            total: result.total,
            page: query.page,
            limit: query.limit,
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<EventosDto> {
        const evento = await this.getEventosUseCase.execute(Number(id));
        if (!evento) throw new NotFoundException('Evento no encontrado');
        return EventosDto.fromDomain(evento);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateEventosDto,
    ): Promise<void> {
        await this.updateEventosUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteEventosUseCase.execute(Number(id));
    }
}
