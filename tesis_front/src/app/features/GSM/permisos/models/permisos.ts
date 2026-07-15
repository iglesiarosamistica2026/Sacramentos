export interface Permisos {
    id: number;
    tipo_sacramento: string;
    fecha_permiso: string;
    parroquia_destino: string;
    parroco_destino: number;
    persona_sacramento1: number;
    padre1: number | null;
    madre1: number | null;
    persona_sacramento2: number | null;
    observacion: string;
    vicario_parroquial: string;
    vicario_episcopal: string;
}
