export class CartaConfirmacion {
    constructor(
        public readonly id: number,
        public tipo_sacramento: string,
        public fecha: Date,
        public persona_sacramento: number,
        public vicario_parroquial: string | null,
        public vicario_episcopal: string | null,
    ) { }

    static crear(
        tipo_sacramento: string,
        fecha: Date,
        persona_sacramento: number,
        vicario_parroquial?: string | null,
        vicario_episcopal?: string | null,
    ): CartaConfirmacion {

        if (!tipo_sacramento || !fecha || !persona_sacramento) {
            throw new Error('Datos inválidos para crear una carta de confirmación');
        }

        return new CartaConfirmacion(
            0,
            tipo_sacramento,
            fecha,
            persona_sacramento,
            vicario_parroquial ?? null,
            vicario_episcopal ?? null,
        );
    }

    actualizarDatos(
        tipo_sacramento?: string,
        fecha?: Date,
        persona_sacramento?: number,
        vicario_parroquial?: string | null,
        vicario_episcopal?: string | null,
    ): void {

        if (
            tipo_sacramento === undefined &&
            fecha === undefined &&
            persona_sacramento === undefined &&
            vicario_parroquial === undefined &&
            vicario_episcopal === undefined
        ) {
            throw new Error('Datos inválidos para actualizar la carta de confirmación');
        }

        if (tipo_sacramento !== undefined) this.tipo_sacramento = tipo_sacramento;
        if (fecha !== undefined) this.fecha = fecha;
        if (persona_sacramento !== undefined) this.persona_sacramento = persona_sacramento;
        if (vicario_parroquial !== undefined) this.vicario_parroquial = vicario_parroquial;
        if (vicario_episcopal !== undefined) this.vicario_episcopal = vicario_episcopal;
    }
}
