import { AssetKey } from "../services/pdf-assets.service";

export interface SolicitudDispensaProclamasData {
    fechaEmision: string;
    fecha: string;
    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;

    destinatarioNombre: string;
    destinatarioTitulo: string;

    novio: { nombre: string; nacionalidad: string; cedula: string; };
    novia: { nombre: string; nacionalidad: string; cedula: string; };

    vicarioParroquial: string;
    vicarioEpiscopal: string;
}

export const SolicitudDispensaProclamasTemplate = {
    type: 'SOLICITUD_DISPENSA_PROCLAMAS' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: SolicitudDispensaProclamasData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: SolicitudDispensaProclamasData) => {
        const logoBox = (img?: string) => {
            if (!img) return { text: ' ', width: 70, height: 70 };
            return { image: img, width: 70, height: 70, alignment: 'center' };
        };

        return {
            pageSize: 'A4',
            pageMargins: [55, 35, 55, 90],

            footer: () => ({
                margin: [55, 0, 55, 30],
                stack: [
                    { text: '____________________________________', alignment: 'center' },
                    { text: d.vicarioParroquial, bold: true, alignment: 'center', margin: [0, 6, 0, 0] },
                    { text: d.vicarioEpiscopal, alignment: 'center', margin: [0, 0, 0, 10] },
                    {
                        text:
                            'Dirección: Sauces 8 Mz. 2121 Sol. 3-1 - Teléfono (+593) 997967245\n' +
                            'Email: mariarosamisticap@gmail.com\n' +
                            'Guayaquil - Ecuador',
                        fontSize: 9,
                        alignment: 'center'
                    }
                ]
            }),

            content: [
                {
                    columns: [
                        { width: '25%', stack: [logoBox(d.logoIzq)] },
                        {
                            width: '50%',
                            stack: [
                                { text: 'ARQUIDIÓCESIS DE GUAYAQUIL', style: 'headBold' },
                                { text: 'Parroquia Eclesiástica', style: 'head' },
                                { text: 'María Rosa Mística', style: 'headBold' },
                                { text: 'Vicaría San Juan Pablo II (Norte)', style: 'head' }
                            ],
                            alignment: 'center'
                        },
                        { width: '25%', stack: [logoBox(d.logoDer)] }
                    ]
                },

                { text: '\n' },


                { text: 'SOLICITUD DE DISPENSA DE PROCLAMAS', style: 'title' },

                { text: '\n' },


                { text: d.fecha, style: 'dateRight', margin: [0, 8, 0, 10] },

                { text: 'Monseñor', style: 'pLeft' },
                { text: d.destinatarioNombre, style: 'pLeftBold', margin: [0, 2, 0, 0] },
                { text: d.destinatarioTitulo, style: 'pLeft', margin: [0, 2, 0, 0] },


                { text: 'Los Suscritos:', style: 'pLeftBold' },

                {
                    text: `${d.novio.nombre}, de nacionalidad ${d.novio.nacionalidad} con C.I. ${d.novio.cedula}`,
                    style: 'pLeft',
                    margin: [0, 0, 0, 8]
                },
                {
                    text: `${d.novia.nombre}, de nacionalidad ${d.novia.nacionalidad} con C.I. ${d.novia.cedula}`,
                    style: 'pLeft',
                    margin: [0, 0, 0, 4]
                },
                {
                    text:
                        'Feligreses de esta Parroquia, desean contraer Matrimonio Eclesiástico, habiendo\n' +
                        'sido practicada la información de libertad y soltería y no habiendo descubierto ningún\n' +
                        'impedimento, humildemente solicitan a Usted, se digne concederles la Dispensa de\n' +
                        'las Tres Proclamas Canónicas.',
                    style: 'pJust',
                    margin: [0, 6, 0, 10]
                },

                {
                    text:
                        'El infrascrito Párroco por el bien espiritual de sus feligreses, respetuosamente pide a\n' +
                        'usted, se digne concederles la Dispensa solicitada.',
                    style: 'pJust',
                    margin: [0, 0, 0, 10]
                },

            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },

                title: { fontSize: 14, bold: true, alignment: 'center', margin: [0, 2, 0, 2] },

                dateRight: { fontSize: 10.5, alignment: 'right' },

                pLeft: { fontSize: 11, alignment: 'left', lineHeight: 1.3 },
                pLeftBold: { fontSize: 11, alignment: 'left', bold: true, lineHeight: 1.3 },
                pJust: { fontSize: 11, alignment: 'justify', lineHeight: 1.3 },

                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }
};
