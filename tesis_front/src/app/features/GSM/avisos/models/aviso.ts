export interface Avisos {
    id: number;

    tipo_sacramento: string;
    fecha_aviso: string;

    parroquia_destino: string | null;
    parroco_destino: number | null;

    persona_sacramento1: number | null;
    padre1: number | null;
    madre1: number | null;

    persona_sacramento2: number | null;
    vicario_parroquial: string;
    vicario_episcopal: string;
}
