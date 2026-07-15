export class Parametro {
    constructor(
        public readonly id: number,
        public tipos: string,
        public codigo: string,
        public descripcion: string,
        public gcp: number,
        public gsm: number,
        public cupo: number,
    ) { }

    static crear(
        tipos: string,
        codigo: string,
        descripcion: string,
        gcp: number,
        gsm: number,
        cupo: number,
    ): Parametro {

        if (!tipos || !codigo || !descripcion) {
            throw new Error('Datos inválidos para crear un parámetro');
        }

        return new Parametro(
            0,              // ID asignado por la BD
            tipos,
            codigo,
            descripcion,
            gcp,
            gsm,
            cupo,
        );
    }

    actualizarDatos(
        tipos?: string,
        codigo?: string,
        descripcion?: string,
        gcp?: number,
        gsm?: number,
        cupo?: number,
    ): void {

        if (tipos !== undefined) this.tipos = tipos;
        if (codigo !== undefined) this.codigo = codigo;
        if (descripcion !== undefined) this.descripcion = descripcion;
        if (gcp !== undefined) this.gcp = gcp;
        if (gsm !== undefined) this.gsm = gsm;
        if (cupo !== undefined) this.cupo = cupo;
    }
}
