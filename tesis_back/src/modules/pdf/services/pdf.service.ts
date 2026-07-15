import {
    Injectable,
    InternalServerErrorException,
    BadRequestException,
} from '@nestjs/common';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { pdflibAddPlaceholder } from '@signpdf/placeholder-pdf-lib';
import { SignPdf } from '@signpdf/signpdf';
import { P12Signer } from '@signpdf/signer-p12';
import * as fs from 'fs';
import * as path from 'path';
import * as QRCode from 'qrcode';
import { decryptEnv } from '../../../shared/utils/decrypt-env';
import * as forge from 'node-forge';
import { randomUUID } from 'crypto';

type Rect = { page: number; x: number; y: number; w: number; h: number };

@Injectable()
export class PdfService {
    private readonly p12Path = path.join(
        process.cwd(),
        'src',
        'modules',
        'pdf',
        'certs',
        'tu-certificado.p12',
    );

    private getP12PassphraseFromEnv(): string {
        const enc = process.env.P12_PASSWORD_ENC;
        const key = process.env.P12_PASSWORD_KEY;

        if (!enc) throw new Error('Falta P12_PASSWORD_ENC');
        if (!key) throw new Error('Falta P12_PASSWORD_KEY');

        return decryptEnv(enc, key);
    }

    async signPdfAtRectWithUploadedP12(
        pdfBuffer: Buffer,
        p12Buffer: Buffer,
        rect: Rect,
        passphrase: string,
    ): Promise<Buffer> {
        return this.signCore(pdfBuffer, rect, passphrase, p12Buffer);
    }

    async signPdfAtRectUsingEnv(
        pdfBuffer: Buffer,
        rect: Rect,
    ): Promise<Buffer> {
        const passphrase = this.getP12PassphraseFromEnv();
        return this.signCore(pdfBuffer, rect, passphrase);
    }

    private extractSignerNameFromP12(p12Buffer: Buffer, passphrase: string): string {
        try {
            const p12Der = forge.util.createBuffer(p12Buffer.toString('binary'));
            const p12Asn1 = forge.asn1.fromDer(p12Der);
            const p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, passphrase);

            const bags = p12.getBags({ bagType: forge.pki.oids.certBag });
            const certBags = bags[forge.pki.oids.certBag];
            const cert = certBags?.[0]?.cert;

            if (!cert) {
                return 'Firmante no identificado';
            }

            const cnField = cert.subject.getField('CN');
            if (cnField && typeof cnField.value === 'string') {
                const value = cnField.value.trim();
                if (value) return value;
            }

            for (const attr of cert.subject.attributes ?? []) {
                if (
                    (attr?.shortName === 'CN' ||
                        attr?.name === 'commonName' ||
                        attr?.type === '2.5.4.3') &&
                    typeof attr?.value === 'string'
                ) {
                    const value = attr.value.trim();
                    if (value) return value;
                }
            }

            return 'Firmante no identificado';
        } catch {
            return 'Firmante no identificado';
        }
    }

    private formatDateLocal(date: Date): string {
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        const hh = String(date.getHours()).padStart(2, '0');
        const mi = String(date.getMinutes()).padStart(2, '0');
        const ss = String(date.getSeconds()).padStart(2, '0');

        return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
    }

    private async signCore(
        pdfBuffer: Buffer,
        rect: Rect,
        passphrase: string,
        p12Override?: Buffer,
    ): Promise<Buffer> {
        try {
            this.validateInputs(pdfBuffer, rect, passphrase);

            const p12Buffer = p12Override ?? fs.readFileSync(this.p12Path);
            const signerName = this.extractSignerNameFromP12(p12Buffer, passphrase);
            const signedAt = new Date();
            const signedAtText = this.formatDateLocal(signedAt);
            const signatureId = randomUUID();

            const qrContent = `Firmado electrónicamente | ${signerName} | ${signedAtText} | ${signatureId}`;

            const qrBuffer = await QRCode.toBuffer(qrContent, {
                type: 'png',
                width: 600,
                margin: 2,
                errorCorrectionLevel: 'H',
            });

            const pdfDoc = await PDFDocument.load(pdfBuffer);
            const pages = pdfDoc.getPages();

            if (rect.page < 1 || rect.page > pages.length) {
                throw new BadRequestException('Página fuera de rango');
            }

            const page = pages[rect.page - 1];
            const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
            const qrImage = await pdfDoc.embedPng(qrBuffer);

            const padding = 8;
            const qrSize = Math.max(80, rect.h - padding * 2);

            page.drawImage(qrImage, {
                x: rect.x + padding,
                y: rect.y + padding,
                width: qrSize,
                height: qrSize,
            });

            const textX = rect.x + qrSize + 16;
            let textY = rect.y + rect.h - 16;
            const lineGap = 12;

            page.drawText('Firmado electrónicamente', {
                x: textX,
                y: textY,
                size: 8,
                font,
            });

            textY -= lineGap;
            page.drawText(`Firmado por: ${signerName}`, {
                x: textX,
                y: textY,
                size: 8,
                font,
            });

            textY -= lineGap;
            page.drawText(`Fecha: ${signedAtText}`, {
                x: textX,
                y: textY,
                size: 8,
                font,
            });

            pdflibAddPlaceholder({
                pdfDoc,
                pdfPage: page,
                reason: 'Firmado electrónicamente',
                contactInfo: '',
                location: '',
                name: signerName,
                signingTime: signedAt,
                signatureLength: 32768,
                widgetRect: [rect.x, rect.y, rect.x + rect.w, rect.y + rect.h],
            });

            const preparedPdf = Buffer.from(await pdfDoc.save());
            const signer = new P12Signer(p12Buffer, { passphrase });

            return await new SignPdf().sign(preparedPdf, signer);
        } catch (err: any) {
            console.error('SIGN ERROR:', err);

            if (err instanceof BadRequestException) {
                throw err;
            }

            throw new InternalServerErrorException(
                err?.message || 'Error firmando PDF',
            );
        }
    }

    private validateInputs(
        pdfBuffer: Buffer,
        rect: Rect,
        passphrase: string,
    ): void {
        if (!pdfBuffer?.length) {
            throw new BadRequestException('PDF inválido');
        }

        if (!passphrase?.trim()) {
            throw new BadRequestException('Falta contraseña del certificado');
        }

        if (!rect) {
            throw new BadRequestException('Falta rectángulo de firma');
        }

        if (!Number.isInteger(rect.page) || rect.page < 1) {
            throw new BadRequestException('Página inválida');
        }

        const numericValues = [rect.x, rect.y, rect.w, rect.h];
        const areValidNumbers = numericValues.every((n) => Number.isFinite(n));

        if (!areValidNumbers) {
            throw new BadRequestException('Coordenadas de firma inválidas');
        }

        if (rect.w <= 0 || rect.h <= 0) {
            throw new BadRequestException('Ancho y alto deben ser mayores a cero');
        }
    }
}