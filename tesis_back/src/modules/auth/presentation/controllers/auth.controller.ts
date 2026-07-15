import { Body, Controller, Get, Post, Req, Res, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { LoginDto } from '../../application/dto/LoginDto';
import { LoginUseCase } from '../../application/uses-cases/Login.use-case';
import { CreateUsuarioDto } from 'src/modules/usuario/application/dto/CreateUsuario.dto';
import { RegisterUseCase } from '../../application/uses-cases/RegisterUseCase';
import { RolesGuard } from '../../infrastructure/roles.guard';
import { Roles } from '../../infrastructure/roles.decorator';
import { JwtAuthGuard } from '../../infrastructure/JwtAuth.guard';
import express from 'express';
import { Request } from 'express';
@Controller('auth')
export class AuthController {
    constructor(
        private readonly loginUseCase: LoginUseCase,
        private readonly registerUseCase: RegisterUseCase,
    ) { }

    @Post('login')
    async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: express.Response) {
        const { access_token } = await this.loginUseCase.execute(dto);

        res.cookie('access_token', access_token, {
            httpOnly: true,
            sameSite: 'lax',
            secure: false,  // true cuando uses HTTPS
            path: '/',      // CLAVE: comparte en /catequesis /chatbot también
            // maxAge: 8 * 60 * 60 * 1000, // opcional
        });

        return { ok: true };
    }
    @UseGuards(JwtAuthGuard)
    @Get('me')
    me(@Req() req: any) {
        return { user: req.user };
    }

    @Post('logout')
    logout(@Res({ passthrough: true }) res: express.Response) {
        res.clearCookie('access_token', { path: '/' });
        return { ok: true };
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Post('register')
    @UsePipes(new ValidationPipe({ whitelist: true }))
    async register(@Body() dto: CreateUsuarioDto) {
        return this.registerUseCase.execute(dto);
    }
}
