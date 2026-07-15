import { AssetKey } from "../services/pdf-assets.service";

export interface AvisoMatrimonioData {
    fechaEmision: string;
    fecha: string;
    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;
    parroquiaDestino: string;

    persona_sacramento1: string;

    padre1: string;
    madre1: string;

    tomo: string;
    acta: string;
    pagina: string;
    anio: string;
    fechaMatrimonio: string;


    persona_sacramento2: string;

    vicarioParroquial: string;
    vicarioEpiscopal: string;
}

export const AvisoMatrimonioTemplate = {
    type: 'AVISO_MATRIMONIO' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: AvisoMatrimonioData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: AvisoMatrimonioData) => {
        const logoBox = (img?: string) => {
            if (!img) return { text: ' ', width: 70, height: 70 };
            return { image: img, width: 70, height: 70, alignment: 'center' };
        };

        const pCanon =
            `En cumplimiento del Canon 1122 #2 le comunico que ` +
            `la Sr(a). ${d.persona_sacramento1}, hijo.(a) legítima del Sr. ${d.padre1} y de la señora ${d.madre1}, ` +
            `Bautizada en su Parroquia.`;

        const registro =
            `Tomo: ${d.tomo}    Acta: ${d.acta}    Página: ${d.pagina}    Año: ${d.anio}`;

        const pMatrimonio =
            `Contrajo matrimonio en esta parroquia, el día ${d.fechaMatrimonio}, ` +
            `con el Sr(a). ${d.persona_sacramento2}.`;

        const pAnotacion =
            `El Párroco de la Parroquia, ${d.parroquiaDestino}, certifica haber realizado la Anotación correspondiente ` +
            `del Matrimonio de ${d.persona_sacramento1} con ${d.persona_sacramento2}.`;

        return {
            pageSize: 'A4',
            pageMargins: [55, 35, 55, 60],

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

                { text: 'AVISO DE MATRIMONIO', style: 'title' },
                { text: d.fecha, style: 'dateRight' },

                { text: '\n' },

                { text: `Reverendo Párroco de la Parroquia, ${d.parroquiaDestino}`, style: 'pLeft' },

                { text: '\n' },

                { text: pCanon, style: 'pJust' },

                { text: '\n' },

                { text: registro, style: 'pLeft', margin: [0, 6, 0, 10] },

                { text: pMatrimonio, style: 'pJust' },

                { text: '\n' },

                { text: 'Fraternalmente.', style: 'pLeft' },

                { text: ' ', margin: [0, 100, 0, 0] },

                {
                    table: {
                        widths: ['*'],
                        body: [[
                            {
                                stack: [
                                    {
                                        stack: [
                                            { text: '____________________________________', alignment: 'center' },
                                            { text: d.vicarioParroquial, bold: true, alignment: 'center', margin: [0, 6, 0, 0] },
                                            { text: d.vicarioEpiscopal, alignment: 'center', margin: [0, 0, 0, 10] },
                                        ],
                                        margin: [0, 0, 0, 18]
                                    },

                                    { text: 'Aviso de Anotación', style: 'subtitle' },
                                    { text: '\n' },
                                    { text: pAnotacion, style: 'pJust' },
                                    { text: '\n\n' },

                                    {
                                        columns: [
                                            { width: '33%', text: '__________________', alignment: 'center' },
                                            { width: '33%', text: '__________________', alignment: 'center' },
                                            { width: '34%', text: '_____________________', alignment: 'center' }
                                        ]
                                    },
                                    {
                                        columns: [
                                            { width: '33%', text: 'Lugar', style: 'smallCenter' },
                                            { width: '33%', text: 'Fecha', style: 'smallCenter' },
                                            { width: '34%', text: 'Firma', style: 'smallCenter' }
                                        ],
                                        margin: [0, 4, 0, 12]
                                    },

                                    { text: 'Favor devolver a la Parroquia', style: 'pLeftBold', margin: [0, 0, 0, 14] },
                                ]
                            }
                        ]]
                    },
                    layout: 'noBorders',
                    dontBreakRows: true
                }
            ],


            footer: {
                margin: [55, 0, 55, 20],
                text:
                    'Dirección: Sauces 8 Mz. 2121 Sol. 3-1 - Teléfono (+593) 997967245\n' +
                    'Email: mariarosamisticap@gmail.com\n' +
                    'Guayaquil - Ecuador',
                style: 'footer'
            },

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },

                title: { fontSize: 14, bold: true, alignment: 'center', margin: [0, 2, 0, 2] },
                subtitle: { fontSize: 12, bold: true, alignment: 'left' },

                dateRight: { fontSize: 10.5, alignment: 'right', margin: [0, 4, 0, 10] },

                pLeft: { fontSize: 11, alignment: 'left', lineHeight: 1.3 },
                pLeftBold: { fontSize: 11, alignment: 'left', bold: true, lineHeight: 1.3 },
                pJust: { fontSize: 11, alignment: 'justify', lineHeight: 1.3 },

                smallCenter: { fontSize: 9.5, alignment: 'center' },

                footer: { fontSize: 9, alignment: 'center' }
            }
        };
    }
};
