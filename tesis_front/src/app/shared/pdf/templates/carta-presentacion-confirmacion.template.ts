import { AssetKey } from "../services/pdf-assets.service";

export interface CartaPresentacionConfirmacionData {
    fechaEmision: string;
    fecha: string;
    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;
    vicaria: string;

    nombreFeligres: string;
    tipoSacramento: string;
    fechaSacramento: string;
    vicarioParroquial: string;

    vicarioEpiscopal: string;
}

export const CartaPresentacionConfirmacionTemplate = {
    type: 'CARTA_PRESENTACION_CONFIRMACION' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: CartaPresentacionConfirmacionData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: CartaPresentacionConfirmacionData) => {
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
                                { text: d.vicaria, style: 'head' }
                            ],
                            alignment: 'center'
                        },
                        { width: '25%', stack: [logoBox(d.logoDer)] }
                    ]
                },

                { text: '\n' },

                { text: 'CARTA DE PRESENTACIÓN PARA', style: 'title' },
                { text: 'CONFIRMACIÓN', style: 'title' },
                { text: 'EN LA VICARIA SAN JUAN PABLO II (NORTE)', style: 'titleSmall' },

                { text: d.fecha, style: 'dateRight' },

                { text: '\n' },

                { text: `Señor Vicario Episcopal: ${d.vicarioParroquial}`, style: 'pLeft' },


                {
                    text: 'Por medio de la presente hago llegar a usted, la fe de bautismo de',
                    style: 'pLeft',
                    margin: [0, 10, 0, 0]
                },

                {
                    text: d.nombreFeligres,
                    style: 'nameBold',
                    margin: [0, 6, 0, 6]
                },

                {
                    text: `Quien contraerá ${d.tipoSacramento} en esta Parroquia el día, ${d.fechaSacramento}`,
                    style: 'pLeft',
                    margin: [0, 6, 0, 6]
                },

                {
                    text: 'Por la atención prestada a la misma, me suscribo de usted.',
                    style: 'pLeft',
                    margin: [0, 10, 0, 0]
                },

                { text: '\n' },
                { text: 'Atentamente,', style: 'pLeft' },
            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },

                title: { fontSize: 14, bold: true, alignment: 'center', margin: [0, 2, 0, 2] },
                titleSmall: { fontSize: 11.5, bold: true, alignment: 'center', margin: [0, 2, 0, 2] },

                dateRight: { fontSize: 10.5, alignment: 'right', margin: [0, 6, 0, 12] },

                pLeft: { fontSize: 11, alignment: 'left', lineHeight: 1.3 },
                nameBold: { fontSize: 12, bold: true, alignment: 'left' },

                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }
};
