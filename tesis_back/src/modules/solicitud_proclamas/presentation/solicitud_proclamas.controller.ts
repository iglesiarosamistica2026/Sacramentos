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

import { ListSolicitudProclamasUseCase } from '../application/use-cases/ListSolicitudProclamas.use-case';
import { RegisterSolicitudProclamasUseCase } from '../application/use-cases/RegisterSolicitudProclamas.use-case';
import { GetSolicitudProclamasUseCase } from '../application/use-cases/GetSolicitudProclamas.use-case';
import { UpdateSolicitudProclamasUseCase } from '../application/use-cases/UpdateSolicitudProclamas.use-case';
import { DeleteSolicitudProclamasUseCase } from '../application/use-cases/DeleteSolicitudProclamas.use-case';

import { CreateSolicitudProclamasDto } from '../application/dto/CreateSolicitudProclamas.dto';
import { SolicitudProclamasDto } from '../application/dto/SolicitudProclamas.dto';
import { UpdateSolicitudProclamasDto } from '../application/dto/UpdateSolicitudProclamas.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { SolicitudProclamasListQueryDto } from '../application/dto/SolicitudProclamasListQuery.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';

@Controller('solicitud-proclamas')
@UseGuards(JwtAuthGuard)
export class SolicitudProclamasController {
    constructor(
        private readonly registerSolicitudProclamasUseCase: RegisterSolicitudProclamasUseCase,
        private readonly listSolicitudProclamasUseCase: ListSolicitudProclamasUseCase,
        private readonly getSolicitudProclamasUseCase: GetSolicitudProclamasUseCase,
        private readonly updateSolicitudProclamasUseCase: UpdateSolicitudProclamasUseCase,
        private readonly deleteSolicitudProclamasUseCase: DeleteSolicitudProclamasUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreateSolicitudProclamasDto): Promise<SolicitudProclamasDto> {
        const solicitud = await this.registerSolicitudProclamasUseCase.execute(payload);
        return SolicitudProclamasDto.fromDomain(solicitud);
    }

    @Get()
    @ApiQuery({ name: 'feligres', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }))
    async listar(
        @Query() query: SolicitudProclamasListQueryDto,
    ): Promise<PaginatedResponse<SolicitudProclamasDto>> {

        const filtros = query.feligres ? { feligres: query.feligres } : undefined;

        const result = await this.listSolicitudProclamasUseCase.execute(filtros, query.page, query.limit);

        return {
            data: result.data.map(s => SolicitudProclamasDto.fromDomain(s)),
            total: result.total,
            page: query.page,
            limit: query.limit,
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<SolicitudProclamasDto> {
        const solicitud = await this.getSolicitudProclamasUseCase.execute(Number(id));
        if (!solicitud) {
            throw new NotFoundException('Solicitud de Proclamas no encontrada');
        }
        return SolicitudProclamasDto.fromDomain(solicitud);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateSolicitudProclamasDto,
    ): Promise<void> {
        await this.updateSolicitudProclamasUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteSolicitudProclamasUseCase.execute(Number(id));
    }
}
