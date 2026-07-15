import { AssetKey } from "../services/pdf-assets.service";

export interface CertificadoBautismoData {
    fechaEmision: string;

    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;
    feligres: string;


    registroParroquial: {
        numero: string;
        tomo: string;
        pagina: string;
    };

    registroCivil: {
        anio: string;
        tomo: string;
        pagina: string;
        acta: string;
        lugar: string;
    };

    notaMarginal: string;

    fechaBautismo: string;
    sacerdoteBautiza: string;

    nacimiento: {
        lugar: string;
        fecha: string;
        cedula?: string;
    };

    padres: {
        padre: string;
        madre: string;
    };

    padrinos: string[];


    vicarioParroquial: string;
    vicarioEpiscopal: string;

}


export const CertificadoBautismoTemplate = {
    type: 'CERTIFICADO_BAUTISMO' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: CertificadoBautismoData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: CertificadoBautismoData) => {
        const logoBox = (img?: string) => {
            if (!img) return { text: ' ', width: 70, height: 70 };
            return { image: img, width: 70, height: 70, alignment: 'center' };
        };

        const padrinosText = d.padrinos?.length ? d.padrinos.join(', ') : '—';


        const kvTable = (rows: Array<[string, string]>) => ({
            table: {
                widths: ['55%', '45%'],
                body: rows.map(([k, v]) => [
                    { text: k, style: 'kvKey' },
                    { text: v, style: 'kvVal' }
                ])
            },
            layout: 'noBorders' as const
        });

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
                { text: 'CERTIFICADO DE BAUTISMO', style: 'title' },

                { text: d.fechaEmision, style: 'dateRight' },

                { text: '\n' },

                {
                    columns: [

                        {
                            width: '34%',
                            stack: [
                                { text: d.feligres, style: 'leftName', margin: [0, 0, 0, 14] },

                                { text: 'REGISTRO\nPARROQUIAL', style: 'leftSection', margin: [0, 0, 0, 8] },
                                kvTable([
                                    ['N°', d.registroParroquial.numero],
                                    ['Tomo', d.registroParroquial.tomo],
                                    ['Página', d.registroParroquial.pagina],
                                ]),

                                { text: '\n' },

                                { text: 'REGISTRO CIVIL', style: 'leftSection', margin: [0, 6, 0, 8] },
                                kvTable([
                                    ['Año', d.registroCivil.anio],
                                    ['Tomo', d.registroCivil.tomo],
                                    ['Página', d.registroCivil.pagina],
                                    ['Acta', d.registroCivil.acta],
                                    ['Registro civil', d.registroCivil.lugar],
                                ]),


                                { text: '\n\n' },

                                { text: 'NOTA MARGINAL', style: 'leftSection', margin: [0, 0, 0, 8] },
                                { text: d.notaMarginal, style: 'leftNote' }
                            ]
                        },


                        {
                            width: '66%',
                            stack: [
                                { text: `El suscrito, ${d.vicarioParroquial ?? ''}`, style: 'pLeft' },

                                {
                                    text:
                                        'CERTIFICA en forma legal que, en el libro de\n' +
                                        'bautizos de este despacho parroquial se halla\n' +
                                        'una partida que copiada literalmente dice:',
                                    style: 'pJust'
                                },

                                { text: '\n' },

                                {
                                    text:
                                        `En la Parroquia "${d.parroquiaNombre}".\n` +
                                        `El día ${d.fechaBautismo}.\n` +
                                        `El ${d.sacerdoteBautiza}.\n` +
                                        'Bautizó solemnemente a:',
                                    style: 'pLeft'
                                },

                                { text: '\n' },

                                { text: d.feligres, style: 'bautizadoCenter' },

                                { text: '\n' },

                                {
                                    text:
                                        `Nacido(a) en ${d.nacimiento.lugar} el día ${d.nacimiento.fecha},\n` +
                                        `con Cédula de Ciudadanía # ${d.nacimiento.cedula ?? ''}, hijo(a) legítimo(a) de\n` +
                                        `${d.padres.padre} y de ${d.padres.madre}.`,
                                    style: 'pJust'
                                },

                                { text: '\n' },

                                { text: 'Fueron sus padrinos:', style: 'pLeft' },
                                { text: padrinosText, style: 'pLeftBold', margin: [0, 4, 0, 0] },

                                { text: '\n' },

                                {
                                    text:
                                        'Quienes quedaron advertidos del parentesco espiritual y\n' +
                                        'obligaciones contraídas.',
                                    style: 'pJust'
                                },

                                { text: '\n' },

                                {
                                    text:
                                        'Es fiel copia del Original que reposa en nuestros archivos,\n' +
                                        'cualquier cambio se puede realizar con la partida de\n' +
                                        'nacimiento.',
                                    style: 'pJust'
                                }
                            ]
                        }
                    ],
                    columnGap: 18
                },


            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },
                title: {
                    fontSize: 14,
                    bold: true,
                    alignment: 'center',
                    margin: [0, 6, 0, 6]
                },

                dateRight: { fontSize: 10.5, alignment: 'right' },

                leftName: { fontSize: 10.5, bold: true, alignment: 'center' },
                leftSection: { fontSize: 10, bold: true, alignment: 'center' },
                leftNote: { fontSize: 9.5, alignment: 'center' },

                kvKey: { fontSize: 10, alignment: 'left' },
                kvVal: { fontSize: 10, alignment: 'right' },

                pLeft: { fontSize: 10.5, alignment: 'left', lineHeight: 1.25 },
                pLeftBold: { fontSize: 10.5, alignment: 'left', bold: true, lineHeight: 1.25 },
                pJust: { fontSize: 10.5, alignment: 'justify', lineHeight: 1.25 },

                bautizadoCenter: { fontSize: 11, bold: true, alignment: 'center' },

                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }
};
