import { AssetKey } from "../services/pdf-assets.service";

export interface CertificadoPreparacionSacramentosData {
    fechaEmision: string;
    fecha: string;
    logoIzq?: string;
    logoDer?: string;
    parroquiaNombre: string;

    nombrePersona: string;
    sacramento: string;

    vicarioParroquial: string;
    vicarioEpiscopal: string;
}

export const CertificadoPreparacionSacramentosTemplate = {
    type: 'CERTIFICADO_PREPARACION_SACRAMENTOS' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (
        data: CertificadoPreparacionSacramentosData,
        assets: Record<AssetKey, string>
    ) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: CertificadoPreparacionSacramentosData) => {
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

                { text: 'CERTIFICADO', style: 'title' },
                { text: 'DE', style: 'title' },
                { text: 'PREPARACIÓN A SACRAMENTOS', style: 'title' },


                { text: d.fecha, style: 'dateRight' },

                { text: '\n' },

                { text: `Señor, ${d.vicarioParroquial}`, style: 'pLeft' },
                { text: `Párroco de la Iglesia, "${d.parroquiaNombre}"`, style: 'pLeft', margin: [0, 0, 0, 10] },

                { text: 'Certifica que el (la) Señor (a) :', style: 'pLeft' },

                { text: d.nombrePersona, style: 'personName' },

                { text: 'Recibió la preparación para que se le suministre el sacramento de(la) :', style: 'pLeft' },

                { text: d.sacramento, style: 'sacrament' },

                { text: '\n' },

                {
                    text:
                        'Esperando que se le haga un seguimiento espiritual en su parroquia que le\n' +
                        'ayudará a crecer en el camino de la fé.',
                    style: 'pJust',
                    margin: [0, 0, 0, 10]
                },

                { text: 'Me encomiendo a sus oraciones.', style: 'pLeft' },


            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },

                title: { fontSize: 14, bold: true, alignment: 'center', margin: [0, 2, 0, 2] },

                dateRight: { fontSize: 10.5, alignment: 'right', margin: [0, 4, 0, 10] },

                pLeft: { fontSize: 11, alignment: 'left', lineHeight: 1.3 },
                pJust: { fontSize: 11, alignment: 'justify', lineHeight: 1.3 },

                personName: { fontSize: 12, bold: true, alignment: 'left', margin: [0, 6, 0, 8] },
                sacrament: { fontSize: 11.5, bold: true, alignment: 'left', margin: [0, 6, 0, 6] },

                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }

};
