export interface SolicitudProclamas {
    id: number;
    fecha: string;
    parroquia: string;
    novio: number;
    novia: number;
    parroco_dirigido: string | null;
    vicario_parroquial: string;
    vicario_episcopal: string;
}
