import { AssetKey } from "../services/pdf-assets.service";

export interface PermisoMatrimonialData {
    fechaEmision: string;

    parrocoDestino: string;
    parroquiaDestino: string;
    ciudadDestino: string;

    novia: string;
    novio: string;


    logoIzq?: string;
    logoDer?: string;
    vicarioParroquial: string;
    vicarioEpiscopal: string;
}

export const PermisoMatrimonialTemplate = {
    type: 'PERMISO_MATRIMONIAL' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: PermisoMatrimonialData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: PermisoMatrimonialData) => {
        const logoBox = (img?: string) => {
            if (!img) return { text: ' ', width: 80, height: 80 };
            return { image: img, width: 80, height: 80, alignment: 'center' };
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
                            'Guayaquil - Ecuador'
                        ,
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
                                { text: '"María Rosa Mística"', style: 'headBold' },
                                { text: 'Vicaría San Juan Pablo II (Norte)', style: 'head' }
                            ],
                            alignment: 'center'
                        },
                        { width: '25%', stack: [logoBox(d.logoDer)] }
                    ]
                },

                { text: '\n' },


                { text: 'PERMISO MATRIMONIAL', style: 'title' },


                { text: d.fechaEmision, alignment: 'right', margin: [0, 5, 0, 15] },

                { text: 'Señor,', style: 'pLeft' },
                { text: d.parrocoDestino.toUpperCase(), style: 'pLeftBold' },
                { text: `Párroco de la parroquia, ${d.parroquiaDestino.toUpperCase()}`, style: 'pLeft' },
                // { text: 'Ciudad.-', style: 'pLeft', margin: [0, 0, 0, 10] },

                { text: 'De mis consideraciones', style: 'pLeft', margin: [0, 0, 0, 10] },

                {
                    text:
                        'Por medio de la presente va un saludo fraternal, al igual que doy\n' +
                        'permiso, para que contraigan Matrimonio Eclesiástico,',
                    style: 'pLeft',
                    margin: [0, 0, 0, 10]
                },


                { text: `El Señor ${d.novio.toUpperCase()}`, style: 'pLeft' },
                { text: `con la Srta. ${d.novia.toUpperCase()}`, style: 'pLeft', margin: [0, 0, 0, 10] },

                {
                    text:
                        'Dejo a su criterio la preparación de dicha pareja para recibir el sacramento del\n' +
                        'matrimonio.',
                    style: 'pLeft',
                    margin: [0, 0, 0, 10]
                },

                { text: 'Me encomiendo a sus oraciones.', style: 'pLeft', margin: [0, 0, 0, 10] },

                { text: 'Atentamente,', style: 'pLeft' },


            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },

                title: { fontSize: 14, bold: true, alignment: 'center' },

                pLeft: { fontSize: 11, alignment: 'left', lineHeight: 1.4 },
                pLeftBold: { fontSize: 11, alignment: 'left', bold: true, lineHeight: 1.4 },

                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }

};
