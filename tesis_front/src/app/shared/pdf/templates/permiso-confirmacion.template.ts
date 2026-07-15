import { AssetKey } from "../services/pdf-assets.service";

export interface PermisoConfirmacionData {
    fechaEmision: string;

    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;

    parrocoDestino: string;

    nombreFeligres: string;
    parroquiaDestino: string;
    vicarioParroquial: string;
    vicarioEpiscopal: string;
}

export const PermisoConfirmacionTemplate = {
    type: 'PERMISO_CONFIRMACION' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: PermisoConfirmacionData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: PermisoConfirmacionData) => {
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
                                { text: "María Rosa Mística", style: 'headBold' },
                                { text: 'Vicaría San Juan Pablo II (Norte)', style: 'head' }
                            ],
                            alignment: 'center'
                        },
                        { width: '25%', stack: [logoBox(d.logoDer)] }
                    ]
                },

                { text: '\n' },

                { text: 'PERMISO PARA CONFIRMACIÓN', style: 'title' },
                { text: d.fechaEmision, alignment: 'right', margin: [0, 5, 0, 15] },

                {
                    text: [
                        `El Suscrito "${d.vicarioParroquial}",\n`,
                        `Párroco de la Iglesia, "María Rosa Mística",\n`,
                        `concede el respectivo permiso a: "${d.nombreFeligres}",\n`,
                        `Para que reciba el Sacramento de la Confirmación en su Parroquia : "${d.parroquiaDestino}".\n`,
                        `Me encomiendo a sus oraciones.`
                    ],
                    style: 'pLeft'
                }
            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },
                title: { fontSize: 14, bold: true, alignment: 'center' },
                pLeft: { fontSize: 11, alignment: 'left', lineHeight: 1.4 },
                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }
};
