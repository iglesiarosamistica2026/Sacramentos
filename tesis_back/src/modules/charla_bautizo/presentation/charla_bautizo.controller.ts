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

import { ListCharlaBautizoUseCase } from '../application/use-cases/ListCharlaBautizo.use-case';
import { RegisterCharlaBautizoUseCase } from '../application/use-cases/RegisterCharlaBautizo.use-case';
import { GetCharlaBautizoUseCase } from '../application/use-cases/GetCharlaBautizo.use-case';
import { UpdateCharlaBautizoUseCase } from '../application/use-cases/UpdateCharlaBautizo.use-case';
import { DeleteCharlaBautizoUseCase } from '../application/use-cases/DeleteCharlaBautizo.use-case';

import { CreateCharlaBautizoDto } from '../application/dto/CreateCharlaBautizo.dto';
import { CharlaBautizoDto } from '../application/dto/CharlaBautizo.dto';
import { UpdateCharlaBautizoDto } from '../application/dto/UpdateCharlaBautizo.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { CharlaBautizoListQueryDto } from '../application/dto/CharlaBautizoListQuery.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';

@Controller('charla-bautizo')
@UseGuards(JwtAuthGuard)
export class CharlaBautizoController {
    constructor(
        private readonly registerCharlaBautizoUseCase: RegisterCharlaBautizoUseCase,
        private readonly listCharlaBautizoUseCase: ListCharlaBautizoUseCase,
        private readonly getCharlaBautizoUseCase: GetCharlaBautizoUseCase,
        private readonly updateCharlaBautizoUseCase: UpdateCharlaBautizoUseCase,
        private readonly deleteCharlaBautizoUseCase: DeleteCharlaBautizoUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreateCharlaBautizoDto): Promise<CharlaBautizoDto> {
        const charla = await this.registerCharlaBautizoUseCase.execute(payload);
        return CharlaBautizoDto.fromDomain(charla);
    }

    @Get()
    @ApiQuery({ name: 'certificado_tipo', required: false })
    @ApiQuery({ name: 'feligres', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }))
    async listar(
        @Query() query: CharlaBautizoListQueryDto,
    ): Promise<PaginatedResponse<CharlaBautizoDto>> {

        const filtros = (query.certificado_tipo || query.feligres)
            ? { certificado_tipo: query.certificado_tipo, feligres: query.feligres }
            : undefined;

        const result = await this.listCharlaBautizoUseCase.execute(filtros, query.page, query.limit);

        return {
            data: result.data.map(c => CharlaBautizoDto.fromDomain(c)),
            total: result.total,
            page: query.page,
            limit: query.limit,
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<CharlaBautizoDto> {
        const charla = await this.getCharlaBautizoUseCase.execute(Number(id));
        if (!charla) {
            throw new NotFoundException('CharlaBautizo no encontrada');
        }
        return CharlaBautizoDto.fromDomain(charla);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateCharlaBautizoDto,
    ): Promise<void> {
        await this.updateCharlaBautizoUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteCharlaBautizoUseCase.execute(Number(id));
    }
}
