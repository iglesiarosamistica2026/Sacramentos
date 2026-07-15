import { AssetKey } from "../services/pdf-assets.service";

export type TipoCharlaPreBautismal = 'PADRES' | 'PADRINOS';

export interface CertificadoCharlaPreBautismalData {
    fechaEmision: string;
    fecha: string;
    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;
    parroco: string;

    participantes: string[];
    tipoCharla: TipoCharlaPreBautismal;

    nombreBautizado?: string;
    frasePadresDe?: string;

    vicarioParroquial: string;
    vicarioEpiscopal: string;
}


export const CertificadoCharlaPreBautismalTemplate = {
    type: 'CERTIFICADO_CHARLA_PREBAUTISMAL' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: CertificadoCharlaPreBautismalData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: CertificadoCharlaPreBautismalData) => {
        const logoBox = (img?: string) => {
            if (!img) return { text: ' ', width: 70, height: 70 };
            return { image: img, width: 70, height: 70, alignment: 'center' };
        };

        const textoCharla =
            d.tipoCharla === 'PADRES'
                ? 'Han recibido la Charla Pre-Bautismal para Padres en ésta Parroquia'
                : 'Han recibido la Charla Pre-Bautismal en ésta Parroquia para ser Padrinos de';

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


                { text: 'CERTIFICADO', style: 'title' },
                { text: 'DE', style: 'title' },
                { text: 'CHARLA PRE-BAUTISMAL', style: 'title' },

                { text: '\n' },


                { text: d.fecha, style: 'dateRight' },

                { text: '\n' },


                { text: `El Suscrito, ${d.vicarioParroquial}`, style: 'pLeft' },
                { text: `Párroco de la Iglesia, "${d.parroquiaNombre}"`, style: 'pLeft', margin: [0, 4, 0, 8] },

                { text: 'Certifica que :', style: 'pLeftBold' },
                { text: '\n' },

                ...d.participantes.map(nombre => ({
                    text: nombre,
                    style: 'nameBold',
                    margin: [0, 4, 0, 4]
                })),

                { text: '\n' },
                ...(d.tipoCharla === 'PADRES' && d.frasePadresDe
                    ? [{ text: d.frasePadresDe, style: 'pLeftBold', margin: [0, 0, 0, 8] }]
                    : []),

                { text: textoCharla, style: 'pLeft' },

                ...(d.tipoCharla === 'PADRINOS' && d.nombreBautizado
                    ? [{ text: d.nombreBautizado, style: 'nameBold', margin: [0, 6, 0, 0] }]
                    : []),


                { text: '\n\n' },

                { text: 'Cordialmente en Cristo y María', style: 'pLeft' },


            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },
                dateRight: { fontSize: 10.5, alignment: 'right' },
                title: { fontSize: 14, bold: true, alignment: 'center', margin: [0, 2, 0, 2] },

                dateLeft: { fontSize: 10.5, alignment: 'left', margin: [0, 6, 0, 10] },

                pLeft: { fontSize: 11, alignment: 'left', lineHeight: 1.3 },
                pLeftBold: { fontSize: 11, alignment: 'left', bold: true },

                nameBold: { fontSize: 12, bold: true, alignment: 'left' },

                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }
};
