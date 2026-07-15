export class Eventos {
    constructor(
        public readonly id: number,
        public tipo_evento: string,
        public fecha_evento: Date,
        public hora_evento: string,
        public estado: string,
        public grupo: string | null,
    ) { }

    static crear(
        tipo_evento: string,
        fecha_evento: Date,
        hora_evento: string,
        estado: string,
        grupo?: string | null,
    ): Eventos {

        if (!tipo_evento || !fecha_evento || !hora_evento || !estado) {
            throw new Error('Datos inválidos para crear un evento');
        }

        return new Eventos(
            0,
            tipo_evento,
            fecha_evento,
            hora_evento,
            estado,
            grupo ?? null,
        );
    }

    actualizarDatos(
        tipo_evento?: string,
        fecha_evento?: Date,
        hora_evento?: string,
        estado?: string,
        grupo?: string | null,
    ): void {

        if (tipo_evento !== undefined) this.tipo_evento = tipo_evento;
        if (fecha_evento !== undefined) this.fecha_evento = fecha_evento;
        if (hora_evento !== undefined) this.hora_evento = hora_evento;
        if (estado !== undefined) this.estado = estado;
        if (grupo !== undefined) this.grupo = grupo;
    }
}
