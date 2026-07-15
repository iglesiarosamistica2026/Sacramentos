import {
    Controller,
    Post,
    Get,
    Put,
    Delete,
    Body,
    Param,
    ParseIntPipe,
    NotFoundException,
    ValidationPipe,
    UsePipes,
    UseGuards,
    Query,
} from '@nestjs/common';
import { RegisterCartaConfirmacionUseCase } from '../../application/use-cases/RegisterCartaConfirmacion.use-case';
import { ListCartaConfirmacionUseCase } from '../../application/use-cases/ListCartaConfirmacion.use-case';
import { GetCartaConfirmacionUseCase } from '../../application/use-cases/GetCartaConfirmacion.use-case';
import { UpdateCartaConfirmacionUseCase } from '../../application/use-cases/UpdateCartaConfirmacion.use-case';
import { DeleteCartaConfirmacionUseCase } from '../../application/use-cases/DeleteCartaConfirmacion.use-case';
import { CreateCartaConfirmacionDto } from '../../application/dto/CreateCartaConfirmacion.dto';
import { CartaConfirmacionDto } from '../../application/dto/CartaConfirmacion.dto';
import { UpdateCartaConfirmacionDto } from '../../application/dto/UpdateCartaConfirmacion.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { ApiQuery } from '@nestjs/swagger';
import { CartaConfirmacionListQueryDto } from '../../application/dto/CartaConfirmacionListQuery.dto';
import { PaginatedResponse } from 'src/shared/pagination/paginated-response';


@Controller('carta-confirmacion')
@UseGuards(JwtAuthGuard)
export class CartaConfirmacionController {

    constructor(
        private readonly registerCartaConfirmacionUseCase: RegisterCartaConfirmacionUseCase,
        private readonly listCartaConfirmacionUseCase: ListCartaConfirmacionUseCase,
        private readonly getCartaConfirmacionUseCase: GetCartaConfirmacionUseCase,
        private readonly updateCartaConfirmacionUseCase: UpdateCartaConfirmacionUseCase,
        private readonly deleteCartaConfirmacionUseCase: DeleteCartaConfirmacionUseCase,
    ) { }

    @Post()
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async crear(
        @Body() payload: CreateCartaConfirmacionDto
    ): Promise<CartaConfirmacionDto> {

        const carta = await this.registerCartaConfirmacionUseCase.execute(payload);
        return CartaConfirmacionDto.fromDomain(carta);
    }

    @Get()
    @ApiQuery({ name: 'tipo', required: false })
    @ApiQuery({ name: 'feligres', required: false })
    @ApiQuery({ name: 'page', required: false })
    @ApiQuery({ name: 'limit', required: false })
    @UsePipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
    }))
    async listar(
        @Query() query: CartaConfirmacionListQueryDto,
    ): Promise<PaginatedResponse<CartaConfirmacionDto>> {

        const filtros = (query.tipo || query.feligres)
            ? { tipo: query.tipo, feligres: query.feligres }
            : undefined;

        const result = await this.listCartaConfirmacionUseCase.execute(
            filtros,
            query.page,
            query.limit
        );

        return {
            data: result.data.map(c => CartaConfirmacionDto.fromDomain(c)),
            total: result.total,
            page: query.page,
            limit: query.limit,
        };
    }

    @Get(':id')
    async obtener(@Param('id') id: string): Promise<CartaConfirmacionDto> {

        const carta = await this.getCartaConfirmacionUseCase.execute(Number(id));

        if (!carta) {
            throw new NotFoundException('Carta de confirmación no encontrada');
        }

        return CartaConfirmacionDto.fromDomain(carta);
    }

    @Put(':id')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async actualizar(
        @Param('id') id: string,
        @Body() payload: UpdateCartaConfirmacionDto,
    ): Promise<void> {

        await this.updateCartaConfirmacionUseCase.execute(Number(id), payload);
    }

    @Delete(':id')
    async eliminar(@Param('id') id: string): Promise<void> {
        await this.deleteCartaConfirmacionUseCase.execute(Number(id));
    }
}
