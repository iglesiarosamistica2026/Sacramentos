import { Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, Query, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ListFeligresUseCase } from '../../application/use-cases/ListFeligres.use-case';
import { RegisterFeligresUseCase } from '../../application/use-cases/RegisterFeligres.use-case';
import { GetFeligresUseCase } from '../../application/use-cases/GetFeligres.use-case';
import { UpdateFeligresUseCase } from '../../application/use-cases/UpdateFeligres.use-case';
import { DeleteFeligresUseCase } from '../../application/use-cases/DeleteFeligres.use-case';
import { CreateFeligresDto } from '../../application/dto/CreateFeligres.dto';
import { FeligresDto } from '../../application/dto/Feligres.dto';
import { UpdateFeligresDto } from '../../application/dto/UpdateFeligres.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { PaginationQueryDto } from 'src/shared/pagination/pagination-query.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';
import { FeligresListQueryDto } from '../../application/dto/feligres-list-query.dto';

@UseGuards(JwtAuthGuard)
@Controller('feligres')
export class FeligresController {

    constructor(
        private readonly registerFeligresUseCase: RegisterFeligresUseCase,
        private readonly listFeligresUseCase: ListFeligresUseCase,
        private readonly getFeligresUseCase: GetFeligresUseCase,
        private readonly updateFeligresUseCase: UpdateFeligresUseCase,
        private readonly deleteFeligresUseCase: DeleteFeligresUseCase,
    ) { }


    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(@Body() payload: CreateFeligresDto): Promise<FeligresDto> {
        const usuario = await this.registerFeligresUseCase.execute(payload);
        return FeligresDto.fromDomain(usuario);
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
        @Query() query: FeligresListQueryDto,
    ): Promise<PaginatedResponse<FeligresDto>> {

        const filtros = query.nombreCompleto
            ? { nombreCompleto: query.nombreCompleto }
            : undefined;

        const result = await this.listFeligresUseCase.execute(
            filtros,
            query.page,
            query.limit
        );

        return {
            data: result.data.map((u) => FeligresDto.fromDomain(u)),
            total: result.total,
            page: query.page,
            limit: query.limit,
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<FeligresDto> {
        const usuario = await this.getFeligresUseCase.execute(Number(id));
        if (!usuario) throw new NotFoundException('Feligres no encontrado');
        return FeligresDto.fromDomain(usuario);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateFeligresDto,
    ): Promise<void> {
        await this.updateFeligresUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteFeligresUseCase.execute(Number(id));
    }

}
