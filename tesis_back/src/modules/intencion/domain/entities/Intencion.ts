export class Intencion {
    constructor(
        public readonly id: number,
        public fecha_emision: Date,
        public estado: string,
        public fecha_misa: Date,
        public motivo_misa: string | null,
        public persona_ofrece: string | null,
        public horario_misa: string | null,
        public detalle_misa: string | null,
        public valor: number | null,
    ) { }

    static crear(
        fecha_emision: Date,
        estado: string,
        fecha_misa: Date,
        motivo_misa?: string | null,
        persona_ofrece?: string | null,
        horario_misa?: string | null,
        detalle_misa?: string | null,
        valor?: number | null,
    ): Intencion {

        if (!fecha_emision || !estado || !fecha_misa) {
            throw new Error('Datos inválidos para crear una intención de misa');
        }

        if (valor != null && valor < 0) {
            throw new Error('El valor de la intención no puede ser negativo');
        }

        return new Intencion(
            0,
            fecha_emision,
            estado,
            fecha_misa,
            motivo_misa ?? null,
            persona_ofrece ?? null,
            horario_misa ?? null,
            detalle_misa ?? null,
            valor ?? null,
        );
    }

    actualizarDatos(
        fecha_emision?: Date,
        estado?: string,
        fecha_misa?: Date,
        motivo_misa?: string | null,
        persona_ofrece?: string | null,
        horario_misa?: string | null,
        detalle_misa?: string | null,
        valor?: number | null,
    ): void {

        if (fecha_emision !== undefined) this.fecha_emision = fecha_emision;
        if (estado !== undefined) this.estado = estado;
        if (fecha_misa !== undefined) this.fecha_misa = fecha_misa;
        if (motivo_misa !== undefined) this.motivo_misa = motivo_misa;
        if (persona_ofrece !== undefined) this.persona_ofrece = persona_ofrece;
        if (horario_misa !== undefined) this.horario_misa = horario_misa;
        if (detalle_misa !== undefined) this.detalle_misa = detalle_misa;
        if (valor !== undefined) this.valor = valor;
    }

}
