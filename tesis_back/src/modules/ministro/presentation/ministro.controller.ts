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

import { ListMinistroUseCase } from '../application/use-cases/ListMinistro.use-case';
import { RegisterMinistroUseCase } from '../application/use-cases/RegisterMinistro.use-case';
import { GetMinistroUseCase } from '../application/use-cases/GetMinistro.use-case';
import { UpdateMinistroUseCase } from '../application/use-cases/UpdateMinistro.use-case';
import { DeleteMinistroUseCase } from '../application/use-cases/DeleteMinistro.use-case';

import { CreateMinistroDto } from '../application/dto/CreateMinistro.dto';
import { MinistroDto } from '../application/dto/Ministro.dto';
import { UpdateMinistroDto } from '../application/dto/UpdateMinistro.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { PaginationQueryDto } from 'src/shared/pagination/pagination-query.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';
import { MinistroListQueryDto } from '../application/dto/ministro-list-query.dto';

@Controller('ministro')
@UseGuards(JwtAuthGuard)
export class MinistroController {
    constructor(
        private readonly registerMinistroUseCase: RegisterMinistroUseCase,
        private readonly listMinistroUseCase: ListMinistroUseCase,
        private readonly getMinistroUseCase: GetMinistroUseCase,
        private readonly updateMinistroUseCase: UpdateMinistroUseCase,
        private readonly deleteMinistroUseCase: DeleteMinistroUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreateMinistroDto): Promise<MinistroDto> {
        const ministro = await this.registerMinistroUseCase.execute(payload);
        return MinistroDto.fromDomain(ministro);
    }

    @Get()
    @ApiQuery({ name: 'nombreCompleto', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true
    }))
    async listar(
        @Query() query: MinistroListQueryDto,
    ): Promise<PaginatedResponse<MinistroDto>> {

        const filtros = query.nombreCompleto
            ? { nombreCompleto: query.nombreCompleto }
            : undefined;

        const result = await this.listMinistroUseCase.execute(filtros, query.page, query.limit);

        return {
            data: result.data.map(m => MinistroDto.fromDomain(m)),
            total: result.total,
            page: query.page,
            limit: query.limit,
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<MinistroDto> {
        const ministro = await this.getMinistroUseCase.execute(Number(id));
        if (!ministro) {
            throw new NotFoundException('Ministro no encontrado');
        }
        return MinistroDto.fromDomain(ministro);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateMinistroDto,
    ): Promise<void> {
        await this.updateMinistroUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteMinistroUseCase.execute(Number(id));
    }
}
