import { CartaPresentacionConfirmacionData, CartaPresentacionConfirmacionTemplate } from './carta-presentacion-confirmacion.template';
import { CertificadoMatrimonioData, CertificadoMatrimonioTemplate } from './certificado-matrimonio.template';
import { CertificadoPrimeraComunionData, CertificadoPrimeraComunionTemplate } from './certificado-primera-comunion.template';
import {
    CertificadoBautismoData,
    CertificadoBautismoTemplate
} from './certificadoBautismo.template';
import {
    CertificadoPreparacionSacramentosData,
    CertificadoPreparacionSacramentosTemplate
}
    from './certificadoPreparacionSacramentos.template';

import { PermisoBautismalData, PermisoBautismalTemplate } from './permiso-bautismal.template';
import { PermisoMatrimonialTemplate, PermisoMatrimonialData } from './permiso-matrimonial.template';
import { PermisoComunionData, PermisoComunionTemplate } from './permisoComunion.template';
import { SolicitudDispensaProclamasData, SolicitudDispensaProclamasTemplate } from './solicitud-dispensa-proclamas.template';
import { CertificadoCharlaPreBautismalData, CertificadoCharlaPreBautismalTemplate } from './certificado-charla-prebautismal.template';
import { CertificadoConfirmacionData, CertificadoConfirmacionTemplate } from './certificado-confirmacion.template';
import { PermisoConfirmacionData, PermisoConfirmacionTemplate } from './permiso-confirmacion.template';
import { AvisoMatrimonioData, AvisoMatrimonioTemplate } from './aviso-matrimonio.template';
import { AvisoComunionData, AvisoComunionTemplate } from './aviso-comunion.template';
import { AvisoConfirmacionData, AvisoConfirmacionTemplate } from './aviso-confirmacion.template';
import { IntencionesMisaData, IntencionesMisaTemplate } from './intecion-misa.template';


export type PdfDocType =
    | 'PERMISO_COMUNION'
    | 'PERMISO_BAUTISMAL'
    | 'PERMISO_MATRIMONIAL'
    | 'PERMISO_CONFIRMACION'
    | 'CERTIFICADO_BAUTISMO'
    | 'CERTIFICADO_CONFIRMACION'
    | 'CERTIFICADO_PREPARACION_SACRAMENTOS'
    | 'CERTIFICADO_PRIMERA_COMUNION'
    | 'CERTIFICADO_MATRIMONIO'
    | 'SOLICITUD_DISPENSA_PROCLAMAS'
    | 'CARTA_PRESENTACION_CONFIRMACION'
    | 'CERTIFICADO_CHARLA_PREBAUTISMAL'
    | 'AVISO_COMUNION'
    | 'AVISO_CONFIRMACION'
    | 'AVISO_MATRIMONIO'
    | 'INTENCIONES_MISA'
    ;

export type TemplateMap = {
    PERMISO_COMUNION: PermisoComunionData;
    PERMISO_BAUTISMAL: PermisoBautismalData;
    PERMISO_MATRIMONIAL: PermisoMatrimonialData;
    PERMISO_CONFIRMACION: PermisoConfirmacionData;
    CERTIFICADO_BAUTISMO: CertificadoBautismoData;
    CERTIFICADO_CONFIRMACION: CertificadoConfirmacionData;
    CERTIFICADO_PREPARACION_SACRAMENTOS: CertificadoPreparacionSacramentosData
    CERTIFICADO_PRIMERA_COMUNION: CertificadoPrimeraComunionData,
    CERTIFICADO_MATRIMONIO: CertificadoMatrimonioData;
    SOLICITUD_DISPENSA_PROCLAMAS: SolicitudDispensaProclamasData;
    CARTA_PRESENTACION_CONFIRMACION: CartaPresentacionConfirmacionData;
    CERTIFICADO_CHARLA_PREBAUTISMAL: CertificadoCharlaPreBautismalData;
    AVISO_COMUNION: AvisoComunionData;
    AVISO_CONFIRMACION: AvisoConfirmacionData;
    AVISO_MATRIMONIO: AvisoMatrimonioData;
    INTENCIONES_MISA: IntencionesMisaData;
};

export const PDF_TEMPLATES = {
    PERMISO_COMUNION: PermisoComunionTemplate,
    PERMISO_MATRIMONIAL: PermisoMatrimonialTemplate,
    PERMISO_BAUTISMAL: PermisoBautismalTemplate,
    PERMISO_CONFIRMACION: PermisoConfirmacionTemplate,
    CERTIFICADO_BAUTISMO: CertificadoBautismoTemplate,
    CERTIFICADO_CONFIRMACION: CertificadoConfirmacionTemplate,
    CERTIFICADO_PREPARACION_SACRAMENTOS: CertificadoPreparacionSacramentosTemplate,
    CERTIFICADO_PRIMERA_COMUNION: CertificadoPrimeraComunionTemplate,
    CERTIFICADO_MATRIMONIO: CertificadoMatrimonioTemplate,
    SOLICITUD_DISPENSA_PROCLAMAS: SolicitudDispensaProclamasTemplate,
    CARTA_PRESENTACION_CONFIRMACION: CartaPresentacionConfirmacionTemplate,
    CERTIFICADO_CHARLA_PREBAUTISMAL: CertificadoCharlaPreBautismalTemplate,
    AVISO_COMUNION: AvisoComunionTemplate,
    AVISO_CONFIRMACION: AvisoConfirmacionTemplate,
    AVISO_MATRIMONIO: AvisoMatrimonioTemplate,
    INTENCIONES_MISA: IntencionesMisaTemplate,

} as const;
