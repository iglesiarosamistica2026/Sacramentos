import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  NotFoundException,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Query,
} from '@nestjs/common';

import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';


import { RegisterUsuarioUseCase } from '../../application/use-cases/RegisterUsuario.use-case';
import { ListUsuariosUseCase } from '../../application/use-cases/ListUsuarios.use-case';
import { GetUsuarioUseCase } from '../../application/use-cases/GetUsuario.use-case';
import { UpdateUsuarioUseCase } from '../../application/use-cases/UpdateUsuario.use-case';
import { DeleteUsuarioUseCase } from '../../application/use-cases/DeleteUsuario.use-case';
import { CreateUsuarioDto } from '../../application/dto/CreateUsuario.dto';
import { UpdateUsuarioDto } from '../../application/dto/UpdateUsuario.dto';
import { UsuarioDto } from '../../application/dto/Usuario.dto';
import { JwtAuthGuard } from 'src/modules/auth/infrastructure/JwtAuth.guard';
import { RolesGuard } from 'src/modules/auth/infrastructure/roles.guard';
import { Roles } from 'src/modules/auth/infrastructure/roles.decorator';
import { ChangePasswordUseCase } from '../../application/use-cases/ChangePasswordUseCase';
import { ChangePasswordDto } from '../../application/dto/ChangePassword.dto';
import { ListUsuariosQueryDto } from '../../application/dto/ListUsuariosQuery.dto';

// @ApiTags('usuarios')

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('usuarios')
export class UsuarioController {
  constructor(
    private readonly registerUseCase: RegisterUsuarioUseCase,
    private readonly listUseCase: ListUsuariosUseCase,
    private readonly getUseCase: GetUsuarioUseCase,
    private readonly updateUseCase: UpdateUsuarioUseCase,
    private readonly deleteUseCase: DeleteUsuarioUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
  ) { }


  // @Post()
  // @UsePipes(new ValidationPipe({ whitelist: true }))
  // async crear(@Body() payload: CreateUsuarioDto): Promise<UsuarioDto> {
  //   const usuario = await this.registerUseCase.execute(payload);
  //   return UsuarioDto.fromDomain(usuario);
  // }


  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @UsePipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }))
  async listar(
    @Query() query: ListUsuariosQueryDto,
  ): Promise<{ data: UsuarioDto[]; total: number; page: number; limit: number }> {

    const result = await this.listUseCase.execute(query.page, query.limit);

    return {
      data: result.data.map((u) => UsuarioDto.fromDomain(u)),
      total: result.total,
      page: query.page,
      limit: query.limit,
    };
  }


  @Get(':id')
  async obtener(@Param('id') id: string): Promise<UsuarioDto> {
    const usuario = await this.getUseCase.execute(Number(id));
    if (!usuario) throw new NotFoundException('Usuario no encontrado');
    return UsuarioDto.fromDomain(usuario);
  }

  @Put(':id')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async actualizar(
    @Param('id') id: string,
    @Body() payload: UpdateUsuarioDto,
  ): Promise<void> {
    await this.updateUseCase.execute(Number(id), payload);
  }

  @Put(':id/password')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async cambiarContrasena(
    @Param('id') id: string,
    @Body() payload: ChangePasswordDto,
  ): Promise<void> {
    await this.changePasswordUseCase.execute(Number(id), payload.nuevaContrasena);
  }

  @Delete(':id')
  async eliminar(@Param('id') id: string): Promise<void> {
    await this.deleteUseCase.execute(Number(id));
  }
}
