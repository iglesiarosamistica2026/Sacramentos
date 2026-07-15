export class HistorialSacramental {
    constructor(
        public readonly id: number,
        public tipo_sacramento: string,
        public fecha_sacramento: string,
        public lugar_sacramento: string,
        public ministro_sacramento: number,
        public ciudad_sacramento: string,
        public provincia_sacramento: string,
        public persona_sacramento1: number,
        public padre1: number,
        public madre1: number,
        public padrino1: number,
        public padrino2: number,
        public madrina1: number,
        public madrina2: number,
        public testigo1: number,
        public testigo2: number,
        public persona_sacramento2: number,
        public padre2: number,
        public madre2: number,
        public anio: string,
        public tomo: string,
        public pagina: string,
        public acta: string,
        public numero: string,
        public lugar_reg_civil: string,
        public tomo_p: string,
        public pagina_p: string,
        public detalle_nm: string,
        public fecha_nm: string,
        public lugar_nm: string,
        public vicario_episcopal: string,
        public vicario_parroquial: string,
    ) { }

    static crear(
        tipo_sacramento: string,
        fecha_sacramento: string,
        lugar_sacramento: string,
        ministro_sacramento: number,
        ciudad_sacramento: string,
        provincia_sacramento: string,
        persona_sacramento1: number,
        padre1: number,
        madre1: number,
        padrino1: number,
        padrino2: number,
        madrina1: number,
        madrina2: number,
        testigo1: number,
        testigo2: number,
        persona_sacramento2: number,
        padre2: number,
        madre2: number,
        anio: string,
        tomo: string,
        pagina: string,
        acta: string,
        numero: string,
        lugar_reg_civil: string,

        tomo_p: string,
        pagina_p: string,
        detalle_nm: string,
        fecha_nm: string,
        lugar_nm: string,
        vicario_episcopal: string,
        vicario_parroquial: string,
    ): HistorialSacramental {
        if (!tipo_sacramento) throw new Error('El tipo de sacramento es obligatorio');
        if (!fecha_sacramento) throw new Error('La fecha del sacramento es obligatoria');

        return new HistorialSacramental(
            0,
            tipo_sacramento,
            fecha_sacramento,
            lugar_sacramento,
            ministro_sacramento,
            ciudad_sacramento,
            provincia_sacramento,
            persona_sacramento1,
            padre1,
            madre1,
            padrino1,
            padrino2,
            madrina1,
            madrina2,
            testigo1,
            testigo2,
            persona_sacramento2,
            padre2,
            madre2,
            anio,
            tomo,
            pagina,
            acta,
            numero,
            lugar_reg_civil,

            tomo_p,
            pagina_p,
            detalle_nm,
            fecha_nm,
            lugar_nm,
            vicario_episcopal,
            vicario_parroquial,
        );
    }

    actualizarDatos(
        tipo_sacramento?: string,
        fecha_sacramento?: string,
        lugar_sacramento?: string,
        ministro_sacramento?: number,
        ciudad_sacramento?: string,
        provincia_sacramento?: string,
        persona_sacramento1?: number,
        padre1?: number,
        madre1?: number,
        padrino1?: number,
        padrino2?: number,
        madrina1?: number,
        madrina2?: number,
        testigo1?: number,
        testigo2?: number,
        persona_sacramento2?: number,
        padre2?: number,
        madre2?: number,
        anio?: string,
        tomo?: string,
        pagina?: string,
        acta?: string,
        numero?: string,
        lugar_reg_civil?: string,

        tomo_p?: string,
        pagina_p?: string,
        detalle_nm?: string,
        fecha_nm?: string,
        lugar_nm?: string,
        vicario_episcopal?: string,
        vicario_parroquial?: string,
    ): void {
        if (tipo_sacramento !== undefined) this.tipo_sacramento = tipo_sacramento;
        if (fecha_sacramento !== undefined) this.fecha_sacramento = fecha_sacramento;
        if (lugar_sacramento !== undefined) this.lugar_sacramento = lugar_sacramento;
        if (ministro_sacramento !== undefined) this.ministro_sacramento = ministro_sacramento;
        if (ciudad_sacramento !== undefined) this.ciudad_sacramento = ciudad_sacramento;
        if (provincia_sacramento !== undefined) this.provincia_sacramento = provincia_sacramento;
        if (persona_sacramento1 !== undefined) this.persona_sacramento1 = persona_sacramento1;
        if (padre1 !== undefined) this.padre1 = padre1;
        if (madre1 !== undefined) this.madre1 = madre1;
        if (padrino1 !== undefined) this.padrino1 = padrino1;
        if (padrino2 !== undefined) this.padrino2 = padrino2;
        if (madrina1 !== undefined) this.madrina1 = madrina1;
        if (madrina2 !== undefined) this.madrina2 = madrina2;
        if (testigo1 !== undefined) this.testigo1 = testigo1;
        if (testigo2 !== undefined) this.testigo2 = testigo2;
        if (persona_sacramento2 !== undefined) this.persona_sacramento2 = persona_sacramento2;
        if (padre2 !== undefined) this.padre2 = padre2;
        if (madre2 !== undefined) this.madre2 = madre2;
        if (anio !== undefined) this.anio = anio;
        if (tomo !== undefined) this.tomo = tomo;
        if (pagina !== undefined) this.pagina = pagina;
        if (acta !== undefined) this.acta = acta;
        if (numero !== undefined) this.numero = numero;
        if (lugar_reg_civil !== undefined) this.lugar_reg_civil = lugar_reg_civil;


        if (tomo_p !== undefined) this.tomo_p = tomo_p;
        if (pagina_p !== undefined) this.pagina_p = pagina_p;
        if (detalle_nm !== undefined) this.detalle_nm = detalle_nm;
        if (fecha_nm !== undefined) this.fecha_nm = fecha_nm;
        if (lugar_nm !== undefined) this.lugar_nm = lugar_nm;
        if (vicario_episcopal !== undefined) this.vicario_episcopal = vicario_episcopal;
        if (vicario_parroquial !== undefined) this.vicario_parroquial = vicario_parroquial;
    }
}
