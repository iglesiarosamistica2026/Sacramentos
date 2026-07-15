export interface CertificadoCharlaBautizo {
    id: number;
    fecha: string;
    parroquia: string | null;

    feligres_bautizar: number;
    madre: number | null;
    padre: number | null;
    padrino: number | null;
    madrina: number | null;
    certificado_tipo: string | null;
    vicario_parroquial: string;
    vicario_episcopal: string;

}
