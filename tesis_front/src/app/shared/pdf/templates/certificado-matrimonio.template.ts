import { AssetKey } from "../services/pdf-assets.service";


export interface CertificadoMatrimonioData {
    fechaEmision: string;

    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;

    registroMatrimonio: {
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

    observacion?: string;

    fechaMatrimonio: string;
    sacerdoteAsiste: string;

    novio: {
        nombre: string;
        parroquiaBautizo: string;
        padre: string;
        madre: string;
    };

    novia: {
        nombre: string;
        parroquiaBautizo: string;
        padre: string;
        madre: string;
    };

    testigos: string[];
    padrinosBoda: string;

    vicarioParroquial: string;
    vicarioEpiscopal: string;
    fechaexpedicion: string;
}

export const CertificadoMatrimonioTemplate = {
    type: 'CERTIFICADO_MATRIMONIO' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: CertificadoMatrimonioData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: CertificadoMatrimonioData) => {
        const logoBox = (img?: string) => {
            if (!img) return { text: ' ', width: 70, height: 70 };
            return { image: img, width: 70, height: 70, alignment: 'center' };
        };

        const kvTable = (rows: Array<[string, string]>) => ({
            table: {
                widths: ['55%', '45%'],
                body: rows.map(([k, v]) => [
                    { text: k, style: 'kvKey' },
                    { text: v ?? '', style: 'kvVal' }
                ])
            },
            layout: 'noBorders' as const
        });

        const testigosTxt = d.testigos?.length ? d.testigos.join(', ') : '—';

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


                { text: 'CERTIFICADO DE MATRIMONIO', style: 'title' },

                { text: d.fechaEmision, style: 'dateRight' },


                { text: '\n' },


                {
                    columns: [

                        {
                            width: '34%',
                            stack: [
                                { text: 'REGISTRO\nDE MATRIMONIO', style: 'leftSection', margin: [0, 0, 0, 8] },
                                kvTable([
                                    ['N°', d.registroMatrimonio.numero],
                                    ['Tomo', d.registroMatrimonio.tomo],
                                    ['Página', d.registroMatrimonio.pagina],
                                ]),

                                { text: '\n' },

                                { text: 'REGISTRO CIVIL', style: 'leftSection', margin: [0, 6, 0, 8] },
                                kvTable([
                                    ['Año:', d.registroCivil.anio],
                                    ['Tomo:', d.registroCivil.tomo],
                                    ['Página:', d.registroCivil.pagina ?? ''],
                                    ['Acta:', d.registroCivil.acta],
                                    ['Lugar:', d.registroCivil.lugar]
                                ]),

                                { text: '\n\n' },

                                { text: 'OBSERVACIÓN', style: 'leftSection', margin: [0, 0, 0, 8] },
                                { text: d.observacion ?? '', style: 'leftObs' }
                            ]
                        },

                        // -------- DERECHA ----------
                        {
                            width: '66%',
                            stack: [
                                {
                                    text:
                                        `En la el día ${d.fechaMatrimonio}, el ${d.sacerdoteAsiste}, ` +
                                        'presenció y bendijo el matrimonio que contrajo eclesiásticamente:',
                                    style: 'pJust'
                                },

                                { text: d.novio.nombre, style: 'nameCenter' },
                                { text: `Bautizado en la parroquia ${d.novio.parroquiaBautizo}`, style: 'pLeft' },
                                { text: `Hijo legítimo del Sr. ${d.novio.padre}`, style: 'pLeft' },
                                { text: `y de la señora ${d.novio.madre}, con la Srta.`, style: 'pLeft', margin: [0, 0, 0, 8] },

                                { text: d.novia.nombre, style: 'nameCenter' },
                                { text: `Bautizada en la parroquia ${d.novia.parroquiaBautizo}`, style: 'pLeft' },
                                { text: `Hija legítima del Sr. ${d.novia.padre}`, style: 'pLeft' },
                                { text: `y de la señora ${d.novia.madre}`, style: 'pLeft' },

                                { text: '\n' },

                                { text: `Fueron Testigos : ${testigosTxt}`, style: 'pLeft' },
                                { text: `Fueron padrinos de la boda: ${d.padrinosBoda ?? ''}`, style: 'pLeft', margin: [0, 6, 0, 0] },

                                { text: '\n' },

                                { text: 'Doy Fe, es fiel copia del original que reposa en nuestros archivos.', style: 'pLeft' },
                                { text: d.fechaEmision, style: 'pLeft', margin: [0, 8, 0, 0] }
                            ]
                        }
                    ],
                    columnGap: 18
                },

            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },

                title: { fontSize: 14, bold: true, alignment: 'center', margin: [0, 2, 0, 2] },
                dateRight: { fontSize: 10.5, alignment: 'right' },
                leftSection: { fontSize: 10, bold: true, alignment: 'center' },
                leftObs: { fontSize: 9.5, alignment: 'center' },

                kvKey: { fontSize: 10, alignment: 'left' },
                kvVal: { fontSize: 10, alignment: 'right' },

                pLeft: { fontSize: 10.5, alignment: 'left', lineHeight: 1.25 },
                pJust: { fontSize: 10.5, alignment: 'justify', lineHeight: 1.25 },

                nameCenter: { fontSize: 11.5, bold: true, alignment: 'center', margin: [0, 6, 0, 6] },

                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }
};
