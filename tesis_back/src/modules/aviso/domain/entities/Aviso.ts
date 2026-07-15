export class Aviso {
    constructor(
        public readonly id: number,
        public tipo_sacramento: string,
        public fecha_aviso: Date,
        public parroquia_destino: string,
        public persona_sacramento1: number,
        public padre1: number,
        public madre1: number,
        public persona_sacramento2: number,
        public vicario_parroquial: string,
        public vicario_episcopal: string,
    ) { }

    static crear(
        tipo_sacramento: string,
        fecha_aviso: Date,
        parroquia_destino: string,
        persona_sacramento1: number,
        padre1: number,
        madre1: number,
        persona_sacramento2: number,
        vicario_parroquial: string,
        vicario_episcopal: string,
    ): Aviso {

        if (!tipo_sacramento) {
            throw new Error('El tipo de sacramento es obligatorio');
        }
        if (!fecha_aviso) {
            throw new Error('La fecha del aviso es obligatoria');
        }

        return new Aviso(
            0, // ID asignado por la BD
            tipo_sacramento,
            fecha_aviso,
            parroquia_destino,
            persona_sacramento1,
            padre1,
            madre1,
            persona_sacramento2,
            vicario_parroquial,
            vicario_episcopal,
        );
    }

    actualizarDatos(
        tipo_sacramento?: string,
        fecha_aviso?: Date,
        parroquia_destino?: string,
        persona_sacramento1?: number,
        padre1?: number,
        madre1?: number,
        persona_sacramento2?: number,
        vicario_parroquial?: string,
        vicario_episcopal?: string
    ): void {

        if (tipo_sacramento !== undefined) this.tipo_sacramento = tipo_sacramento;
        if (fecha_aviso !== undefined) this.fecha_aviso = fecha_aviso;
        if (parroquia_destino !== undefined) this.parroquia_destino = parroquia_destino;
        if (persona_sacramento1 !== undefined) this.persona_sacramento1 = persona_sacramento1;
        if (padre1 !== undefined) this.padre1 = padre1;
        if (madre1 !== undefined) this.madre1 = madre1;
        if (persona_sacramento2 !== undefined) this.persona_sacramento2 = persona_sacramento2;
        if (vicario_parroquial !== undefined) this.vicario_parroquial = vicario_parroquial;
        if (vicario_episcopal !== undefined) this.vicario_episcopal = vicario_episcopal;

    }
}
