export class Permiso {
    constructor(
        public readonly id: number,
        public tipo_sacramento: string,
        public fecha_permiso: Date,
        public parroquia_destino: string,
        public parroco_destino: number,
        public persona_sacramento1: number,
        public padre1: number,
        public madre1: number,
        public persona_sacramento2: number,
        public observacion: string,
        public vicario_parroquial: string,
        public vicario_episcopal: string
    ) { }

    static crear(
        tipo_sacramento: string,
        fecha_permiso: Date,
        parroquia_destino: string,
        parroco_destino: number,
        persona_sacramento1: number,
        padre1: number,
        madre1: number,
        persona_sacramento2: number,
        observacion: string,
        vicario_parroquial: string,
        vicario_episcopal: string
    ): Permiso {

        if (!tipo_sacramento) {
            throw new Error('El tipo de sacramento es obligatorio');
        }
        if (!fecha_permiso) {
            throw new Error('La fecha del permiso es obligatoria');
        }

        return new Permiso(
            0, // ID asignado por la BD
            tipo_sacramento,
            fecha_permiso,
            parroquia_destino,
            parroco_destino,
            persona_sacramento1,
            padre1,
            madre1,
            persona_sacramento2,
            observacion,
            vicario_parroquial,
            vicario_episcopal
        );
    }

    actualizarDatos(
        tipo_sacramento?: string,
        fecha_permiso?: Date,
        parroquia_destino?: string,
        parroco_destino?: number,
        persona_sacramento1?: number,
        padre1?: number,
        madre1?: number,
        persona_sacramento2?: number,
        observacion?: string,
        vicario_parroquial?: string,
        vicario_episcopal?: string
    ): void {

        if (tipo_sacramento !== undefined) this.tipo_sacramento = tipo_sacramento;
        if (fecha_permiso !== undefined) this.fecha_permiso = fecha_permiso;
        if (parroquia_destino !== undefined) this.parroquia_destino = parroquia_destino;
        if (parroco_destino !== undefined) this.parroco_destino = parroco_destino;
        if (persona_sacramento1 !== undefined) this.persona_sacramento1 = persona_sacramento1;
        if (padre1 !== undefined) this.padre1 = padre1;
        if (madre1 !== undefined) this.madre1 = madre1;
        if (persona_sacramento2 !== undefined) this.persona_sacramento2 = persona_sacramento2;
        if (observacion !== undefined) this.observacion = observacion;
        if (vicario_parroquial !== undefined) this.vicario_parroquial = vicario_parroquial;
        if (vicario_episcopal !== undefined) this.vicario_episcopal = vicario_episcopal;
    }
}
