export class PreSacramento {
    constructor(
        public readonly id: number,
        public fecha: Date,
        public tipo_sacramento: string,
        public persona_sacramento: number,
        public vicario_parroquial: string,
        public vicario_episcopal: string,

    ) { }

    static crear(
        fecha: Date,
        tipo_sacramento: string,
        persona_sacramento: number,
        vicario_parroquial: string,
        vicario_episcopal: string,

    ): PreSacramento {

        if (!fecha) {
            throw new Error('La fecha es obligatoria');
        }
        if (!tipo_sacramento) {
            throw new Error('El tipo de sacramento es obligatorio');
        }
        if (!persona_sacramento) {
            throw new Error('La persona que realiza el sacramento es obligatoria');
        }

        return new PreSacramento(
            0, // ID asignado por la BD
            fecha,
            tipo_sacramento,
            persona_sacramento,
            vicario_parroquial,
            vicario_episcopal,
        );
    }

    actualizarDatos(
        fecha?: Date,
        tipo_sacramento?: string,
        persona_sacramento?: number,
        vicario_parroquial?: string,
        vicario_episcopal?: string,
    ): void {
        if (fecha !== undefined) this.fecha = fecha;
        if (tipo_sacramento !== undefined) this.tipo_sacramento = tipo_sacramento;
        if (persona_sacramento !== undefined) this.persona_sacramento = persona_sacramento;
        if (vicario_parroquial !== undefined) this.vicario_parroquial = vicario_parroquial;
        if (vicario_episcopal !== undefined) this.vicario_episcopal = vicario_episcopal;
    }
}
