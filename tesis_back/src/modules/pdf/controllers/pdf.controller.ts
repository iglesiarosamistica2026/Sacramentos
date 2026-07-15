import {
    Controller,
    Post,
    UseInterceptors,
    UploadedFiles,
    UploadedFile,
    Body,
    Res,
    BadRequestException,
} from '@nestjs/common';
import {
    FileInterceptor,
    FileFieldsInterceptor,
} from '@nestjs/platform-express';
import type { Response } from 'express';
import { PdfService } from '../services/pdf.service';

@Controller('pdf')
export class PdfController {
    constructor(private readonly pdfService: PdfService) { }

    @Post('sign-at-position')
    @UseInterceptors(
        FileFieldsInterceptor([
            { name: 'pdf', maxCount: 1 },
            { name: 'p12', maxCount: 1 },
        ]),
    )
    async signAtPosition(
        @UploadedFiles()
        files: {
            pdf?: Express.Multer.File[];
            p12?: Express.Multer.File[];
        },
        @Body('p12Passphrase') p12Passphrase: string,
        @Body('page') pageStr: string,
        @Body('x') xStr: string,
        @Body('y') yStr: string,
        @Body('w') wStr: string,
        @Body('h') hStr: string,
        @Res() res: Response,
    ) {
        const pdfFile = files?.pdf?.[0];
        const p12File = files?.p12?.[0];

        if (!pdfFile?.buffer) {
            throw new BadRequestException('Falta archivo PDF');
        }

        if (!p12File?.buffer) {
            throw new BadRequestException('Falta archivo .p12');
        }

        if (!p12Passphrase?.trim()) {
            throw new BadRequestException('Falta contraseña del certificado');
        }

        const rect = this.parseRect(pageStr, xStr, yStr, wStr, hStr);

        const signedPdf = await this.pdfService.signPdfAtRectWithUploadedP12(
            pdfFile.buffer,
            p12File.buffer,
            rect,
            p12Passphrase,
        );

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="firmado.pdf"');

        return res.send(signedPdf);
    }

    @Post('sign-at-position-env')
    @UseInterceptors(FileInterceptor('pdf'))
    async signAtPositionEnv(
        @UploadedFile() file: Express.Multer.File,
        @Body('page') pageStr: string,
        @Body('x') xStr: string,
        @Body('y') yStr: string,
        @Body('w') wStr: string,
        @Body('h') hStr: string,
        @Res() res: Response,
    ) {
        if (!file?.buffer) {
            throw new BadRequestException('Falta archivo PDF');
        }

        const rect = this.parseRect(pageStr, xStr, yStr, wStr, hStr);

        const signedPdf = await this.pdfService.signPdfAtRectUsingEnv(
            file.buffer,
            rect,
        );

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="firmado.pdf"');

        return res.send(signedPdf);
    }

    private parseRect(
        pageStr: string,
        xStr: string,
        yStr: string,
        wStr: string,
        hStr: string,
    ) {
        const page = Number(pageStr);
        const x = Number(xStr);
        const y = Number(yStr);
        const w = Number(wStr);
        const h = Number(hStr);

        const values = [page, x, y, w, h];
        const allFinite = values.every((value) => Number.isFinite(value));

        if (!allFinite) {
            throw new BadRequestException('page/x/y/w/h inválidos');
        }

        return { page, x, y, w, h };
    }
}