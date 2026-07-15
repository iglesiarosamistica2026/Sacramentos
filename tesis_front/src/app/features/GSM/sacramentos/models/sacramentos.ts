export interface Sacramento {
    id: number;
    tipo_sacramento: string;
    fecha_sacramento: string;
    lugar_sacramento: string;
    ministro_sacramento: number | null;
    ciudad_sacramento: string | null;
    provincia_sacramento: string | null;

    persona_sacramento1: number | null;
    padre1: number | null;
    madre1: number | null;
    padrino1: number | null;
    padrino2: number | null;
    madrina1: number | null;
    madrina2: number | null;
    testigo1: number | null;
    testigo2: number | null;

    persona_sacramento2: number | null;
    padre2: number | null;
    madre2: number | null;

    anio: string | null;
    tomo: string | null;
    pagina: string | null;
    acta: string | null;
    numero: string | null;

    lugar_reg_civil: string | null;

    tomo_p: string | null;
    pagina_p: string | null;
    detalle_nm: string | null;
    fecha_nm: string | null;
    lugar_nm: string | null;
    vicario_episcopal: string | null;
    vicario_parroquial: string | null;
}
