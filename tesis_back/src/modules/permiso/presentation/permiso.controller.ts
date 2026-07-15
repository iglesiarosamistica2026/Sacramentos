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

import { ListPermisoUseCase } from '../application/use-cases/ListPermiso.use-case';
import { RegisterPermisoUseCase } from '../application/use-cases/RegisterPermiso.use-case';
import { GetPermisoUseCase } from '../application/use-cases/GetPermiso.use-case';
import { UpdatePermisoUseCase } from '../application/use-cases/UpdatePermiso.use-case';
import { DeletePermisoUseCase } from '../application/use-cases/DeletePermiso.use-case';

import { CreatePermisoDto } from '../application/dto/CreatePermiso.dto';
import { PermisoDto } from '../application/dto/Permiso.dto';
import { UpdatePermisoDto } from '../application/dto/UpdatePermiso.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { PermisoListQueryDto } from '../application/dto/PermisoListQuery.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';

@Controller('permiso')
@UseGuards(JwtAuthGuard)
export class PermisoController {
    constructor(
        private readonly registerPermisoUseCase: RegisterPermisoUseCase,
        private readonly listPermisoUseCase: ListPermisoUseCase,
        private readonly getPermisoUseCase: GetPermisoUseCase,
        private readonly updatePermisoUseCase: UpdatePermisoUseCase,
        private readonly deletePermisoUseCase: DeletePermisoUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreatePermisoDto): Promise<PermisoDto> {
        const permiso = await this.registerPermisoUseCase.execute(payload);
        return PermisoDto.fromDomain(permiso);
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
        @Query() query: PermisoListQueryDto,
    ): Promise<PaginatedResponse<PermisoDto>> {

        const filtros = (query.tipo || query.feligres || query.personaId)
            ? { tipo: query.tipo, feligres: query.feligres, personaId: query.personaId, }
            : undefined;

        const result = await this.listPermisoUseCase.execute(filtros, query.page, query.limit);

        return {
            data: result.data.map(p => PermisoDto.fromDomain(p)),
            total: result.total,
            page: query.page,
            limit: query.limit,
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<PermisoDto> {
        const permiso = await this.getPermisoUseCase.execute(Number(id));
        if (!permiso) {
            throw new NotFoundException('Permiso no encontrado');
        }
        return PermisoDto.fromDomain(permiso);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdatePermisoDto,
    ): Promise<void> {
        await this.updatePermisoUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deletePermisoUseCase.execute(Number(id));
    }
}
