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

import { ListAvisoUseCase } from '../application/use-cases/ListAviso.use-case';
import { RegisterAvisoUseCase } from '../application/use-cases/RegisterAviso.use-case';
import { GetAvisoUseCase } from '../application/use-cases/GetAviso.use-case';
import { UpdateAvisoUseCase } from '../application/use-cases/UpdateAviso.use-case';
import { DeleteAvisoUseCase } from '../application/use-cases/DeleteAviso.use-case';

import { CreateAvisoDto } from '../application/dto/CreateAviso.dto';
import { AvisoDto } from '../application/dto/Aviso.dto';
import { UpdateAvisoDto } from '../application/dto/UpdateAviso.dto';

import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { AvisoListQueryDto } from '../application/dto/AvisoListQuery.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';

@Controller('aviso')
@UseGuards(JwtAuthGuard)
export class AvisoController {
    constructor(
        private readonly registerAvisoUseCase: RegisterAvisoUseCase,
        private readonly listAvisoUseCase: ListAvisoUseCase,
        private readonly getAvisoUseCase: GetAvisoUseCase,
        private readonly updateAvisoUseCase: UpdateAvisoUseCase,
        private readonly deleteAvisoUseCase: DeleteAvisoUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreateAvisoDto): Promise<AvisoDto> {
        const aviso = await this.registerAvisoUseCase.execute(payload);
        return AvisoDto.fromDomain(aviso);
    }

    @Get()
    @ApiQuery({ name: 'tipo', required: false })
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
        @Query() query: AvisoListQueryDto,
    ): Promise<PaginatedResponse<AvisoDto>> {

        const filtros = (query.tipo || query.feligres || query.personaId)
            ? { tipo: query.tipo, feligres: query.feligres, personaId: query.personaId, }
            : undefined;

        const result = await this.listAvisoUseCase.execute(filtros, query.page, query.limit);

        return {
            data: result.data.map(a => AvisoDto.fromDomain(a)),
            total: result.total,
            page: query.page,
            limit: query.limit
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<AvisoDto> {
        const aviso = await this.getAvisoUseCase.execute(Number(id));
        if (!aviso) {
            throw new NotFoundException('Aviso no encontrado');
        }
        return AvisoDto.fromDomain(aviso);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateAvisoDto,
    ): Promise<void> {
        await this.updateAvisoUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteAvisoUseCase.execute(Number(id));
    }
}
