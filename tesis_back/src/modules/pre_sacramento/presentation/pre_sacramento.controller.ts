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

import { ListPreSacramentoUseCase } from '../application/use-cases/ListPreSacramento.use-case';
import { RegisterPreSacramentoUseCase } from '../application/use-cases/RegisterPreSacramento.use-case';
import { GetPreSacramentoUseCase } from '../application/use-cases/GetPreSacramento.use-case';
import { UpdatePreSacramentoUseCase } from '../application/use-cases/UpdatePreSacramento.use-case';
import { DeletePreSacramentoUseCase } from '../application/use-cases/DeletePreSacramento.use-case';

import { CreatePreSacramentoDto } from '../application/dto/CreatePreSacramento.dto';
import { PreSacramentoDto } from '../application/dto/PreSacramento.dto';
import { UpdatePreSacramentoDto } from '../application/dto/UpdatePreSacramento.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { PreSacramentoListQueryDto } from '../application/dto/PreSacramentoListQuery.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';

@Controller('pre-sacramento')
@UseGuards(JwtAuthGuard)
export class PreSacramentoController {
    constructor(
        private readonly registerPreSacramentoUseCase: RegisterPreSacramentoUseCase,
        private readonly listPreSacramentoUseCase: ListPreSacramentoUseCase,
        private readonly getPreSacramentoUseCase: GetPreSacramentoUseCase,
        private readonly updatePreSacramentoUseCase: UpdatePreSacramentoUseCase,
        private readonly deletePreSacramentoUseCase: DeletePreSacramentoUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreatePreSacramentoDto): Promise<PreSacramentoDto> {
        const pre = await this.registerPreSacramentoUseCase.execute(payload);
        return PreSacramentoDto.fromDomain(pre);
    }

    @Get()
    @ApiQuery({ name: 'tipo', required: false })
    @ApiQuery({ name: 'feligres', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }))
    async listar(
        @Query() query: PreSacramentoListQueryDto,
    ): Promise<PaginatedResponse<PreSacramentoDto>> {

        const filtros = (query.tipo || query.feligres)
            ? { tipo: query.tipo, feligres: query.feligres }
            : undefined;

        const result = await this.listPreSacramentoUseCase.execute(filtros, query.page, query.limit);

        return {
            data: result.data.map(p => PreSacramentoDto.fromDomain(p)),
            total: result.total,
            page: query.page,
            limit: query.limit
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<PreSacramentoDto> {
        const pre = await this.getPreSacramentoUseCase.execute(Number(id));
        if (!pre) {
            throw new NotFoundException('PreSacramento no encontrado');
        }
        return PreSacramentoDto.fromDomain(pre);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdatePreSacramentoDto,
    ): Promise<void> {
        await this.updatePreSacramentoUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deletePreSacramentoUseCase.execute(Number(id));
    }
}
