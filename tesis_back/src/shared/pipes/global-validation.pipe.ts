import { BadRequestException, ValidationPipe } from '@nestjs/common';

export const globalValidationPipe = new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
    validationError: { target: false, value: false },
    exceptionFactory: (errors) => {
        const formatted = errors.map((e) => ({
            field: e.property,
            messages: Object.values(e.constraints ?? {}).slice(0, 1),
        }));

        return new BadRequestException({
            message: 'Errores de validación',
            errors: formatted,
        });
    },
});
