export class SolicitudProclamas {
    constructor(
        public readonly id: number,
        public fecha: Date,
        public parroquia: string,
        public novio: number,
        public novia: number,
        public parroco_dirigido: number,
        public vicario_parroquial: string | null,
        public vicario_episcopal: string | null,
    ) { }

    static crear(
        fecha: Date,
        parroquia: string,
        novio: number,
        novia: number,
        parroco_dirigido: number,
        vicario_parroquial: string | null,
        vicario_episcopal: string | null,
    ): SolicitudProclamas {

        if (!fecha) {
            throw new Error('La fecha es obligatoria');
        }
        if (!novio) {
            throw new Error('El novio es obligatorio');
        }
        if (!novia) {
            throw new Error('La novia es obligatoria');
        }

        return new SolicitudProclamas(
            0, // ID asignado por la BD
            fecha,
            parroquia,
            novio,
            novia,
            parroco_dirigido,
            vicario_parroquial,
            vicario_episcopal,
        );
    }

    actualizarDatos(
        fecha?: Date,
        parroquia?: string,
        novio?: number,
        novia?: number,
        parroco_dirigido?: number,
        vicario_parroquial?: string | null,
        vicario_episcopal?: string | null,
    ): void {
        if (fecha !== undefined) this.fecha = fecha;
        if (parroquia !== undefined) this.parroquia = parroquia;
        if (novio !== undefined) this.novio = novio;
        if (novia !== undefined) this.novia = novia;
        if (parroco_dirigido !== undefined) this.parroco_dirigido = parroco_dirigido;
        if (vicario_parroquial !== undefined) this.vicario_parroquial = vicario_parroquial;
        if (vicario_episcopal !== undefined) this.vicario_episcopal = vicario_episcopal;
    }
}
