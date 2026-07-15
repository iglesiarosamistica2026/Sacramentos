export class CharlaBautizo {
    constructor(
        public readonly id: number,
        public fecha: Date,
        public parroquia: string,
        public feligres_bautizar: number,
        public madre: number,
        public padre: number,
        public padrino: number,
        public madrina: number,
        public certificado_tipo: string,
        public vicario_parroquial: string,
        public vicario_episcopal: string,
        public observacion: string,
    ) { }

    static crear(
        fecha: Date,
        parroquia: string,
        feligres_bautizar: number,
        madre: number,
        padre: number,
        padrino: number,
        madrina: number,
        certificado_tipo: string,
        vicario_parroquial: string,
        vicario_episcopal: string,
        observacion: string,
    ): CharlaBautizo {

        if (!fecha) {
            throw new Error('La fecha es obligatoria');
        }
        if (!feligres_bautizar) {
            throw new Error('El feligrés que se bautiza es obligatorio');
        }

        return new CharlaBautizo(
            0,
            fecha,
            parroquia,
            feligres_bautizar,
            madre,
            padre,
            padrino,
            madrina,
            certificado_tipo,
            vicario_parroquial,
            vicario_episcopal,
            observacion,
        );
    }

    actualizarDatos(
        fecha?: Date,
        parroquia?: string,
        feligres_bautizar?: number,

        madre?: number,
        padre?: number,
        padrino?: number,
        madrina?: number,
        certificado_tipo?: string,
        vicario_parroquial?: string,
        vicario_episcopal?: string,
        observacion?: string,
    ): void {
        if (fecha !== undefined) this.fecha = fecha;
        if (parroquia !== undefined) this.parroquia = parroquia;
        if (feligres_bautizar !== undefined) this.feligres_bautizar = feligres_bautizar;
        if (madre !== undefined) this.madre = madre;
        if (padre !== undefined) this.padre = padre;
        if (padrino !== undefined) this.padrino = padrino;
        if (madrina !== undefined) this.madrina = madrina;
        if (certificado_tipo !== undefined) this.certificado_tipo = certificado_tipo;

        if (vicario_parroquial !== undefined) this.vicario_parroquial = vicario_parroquial;
        if (vicario_episcopal !== undefined) this.vicario_episcopal = vicario_episcopal;
        if (observacion !== undefined) this.observacion = observacion;
    }
}
