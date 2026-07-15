import { AssetKey } from "../services/pdf-assets.service";

export interface PermisoBautismalData {
    fechaEmision: string;

    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;

    parrocoDestino: string;

    padre: string;
    madre: string;
    hijo: string;

    parroquiaDestino: string;
    vicarioParroquial: string;
    vicarioEpiscopal: string;
}


export const PermisoBautismalTemplate = {
    type: 'PERMISO_BAUTISMAL' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: PermisoBautismalData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: PermisoBautismalData) => {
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


                { text: 'PERMISO BAUTISMAL', style: 'title' },
                { text: d.fechaEmision, style: 'dateRight' },

                { text: '\n' },
                { text: `El Suscrito, ${d.vicarioParroquial}`, style: 'pLeft' },
                { text: `Párroco de la Iglesia, "${d.parroquiaNombre}"`, style: 'pLeft', margin: [0, 2, 0, 0] },

                {
                    text: `concede el respectivo permiso al Señor ${d.padre}`,
                    style: 'pLeft',
                    margin: [0, 6, 0, 0]
                },

                {
                    text: `y a la señora ${d.madre}, padres legítimos de :`,
                    style: 'pLeft',
                    margin: [0, 6, 0, 0]
                },

                { text: d.hijo, style: 'nameBold', margin: [0, 10, 0, 0] },

                {
                    text:
                        'Para que se administre el Sacramento del Bautismo, en la Parroquia :\n' +
                        `${d.parroquiaDestino}`,
                    style: 'pLeft',
                    margin: [0, 10, 0, 0]
                },

                {
                    text: 'Dejo a su benevolencia en otorgar dicho sacramento.',
                    style: 'pLeft',
                    margin: [0, 6, 0, 0]
                },

                { text: '\n' },

                { text: 'Me encomiendo a sus oraciones.', style: 'pLeft' },

            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },

                title: { fontSize: 14, bold: true, alignment: 'center', margin: [0, 2, 0, 2] },
                dateRight: { fontSize: 10.5, alignment: 'right', margin: [0, 4, 0, 10] },

                pLeft: { fontSize: 11, alignment: 'left', lineHeight: 1.3 },
                nameBold: { fontSize: 12, bold: true, alignment: 'left' },

                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }

};
