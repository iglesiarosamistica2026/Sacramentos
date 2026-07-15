import { AssetKey } from "../services/pdf-assets.service";

export interface CertificadoPrimeraComunionData {
    fechaEmision: string;

    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;

    // parrocoSuscrito: string;
    fechaActaComunion: string;
    sacerdoteQueCelebra: string;

    comulgante: string;
    parroquiaEucaristia: string;

    padre: string;
    madre: string;

    lugarNacimiento: string;
    fechaNacimiento: string;

    iglesiaBautizo: string;
    fechaBautizo: string;

    padrinos: string;

    tomo: string;
    pagina: string;
    numero: string;


    vicarioParroquial: string;
    vicarioEpiscopal: string;
}

export const CertificadoPrimeraComunionTemplate = {
    type: 'CERTIFICADO_PRIMERA_COMUNION' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: CertificadoPrimeraComunionData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: CertificadoPrimeraComunionData) => {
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
                                { text: "María Rosa Mística", style: 'headBold' },
                                { text: 'Vicaría San Juan Pablo II (Norte)', style: 'head' }
                            ],
                            alignment: 'center'
                        },
                        { width: '25%', stack: [logoBox(d.logoDer)] }
                    ]
                },

                { text: '\n' },

                { text: 'CERTIFICADO DE PRIMERA COMUNIÓN', style: 'title' },
                { text: d.fechaEmision, style: 'dateRight' },

                { text: '\n' },

                { text: `El suscrito, ${d.vicarioParroquial}`, style: 'pLeft' },
                { text: `Párroco de la Iglesia, "${d.parroquiaNombre}"`, style: 'pLeft', margin: [0, 2, 0, 0] },

                {
                    text:
                        'CERTIFICA que, en los archivos de primera comunión de esta parroquia consta\n' +
                        `la inscripción de ${d.comulgante}`,
                    style: 'pLeft',
                    margin: [0, 6, 0, 0]
                },

                { text: `Nacido(a) en ${d.lugarNacimiento} el dia ${d.fechaNacimiento}`, style: 'pLeft', margin: [0, 6, 0, 0] },

                { text: `Hijo(a) legítimo(a) de ${d.padre}`, style: 'pLeft', margin: [0, 6, 0, 0] },
                { text: `y de ${d.madre}`, style: 'pLeft' },

                { text: `Bautizado(a) en la Iglesia ${d.iglesiaBautizo} el dia ${d.fechaBautizo}`, style: 'pLeft', margin: [0, 6, 0, 0] },

                {
                    text: `Recibió el Sacramento de la Eucaristía en "${d.parroquiaEucaristia}"`,
                    style: 'pLeft',
                    margin: [0, 6, 0, 0]
                },

                {
                    text: `El día ${d.fechaActaComunion} por el ${d.sacerdoteQueCelebra}`,
                    style: 'pLeft',
                    margin: [0, 6, 0, 0]
                },

                { text: `Fueron sus padrinos: ${d.padrinos}`, style: 'pLeft', margin: [0, 6, 0, 0] },

                { text: `Tomo: ${d.tomo}  Página: ${d.pagina}  Número: ${d.numero}`, style: 'pLeftBold', margin: [0, 6, 0, 0] },

                { text: 'Es fiel copia del original que reposa en nuestros archivos', style: 'pLeft', margin: [0, 6, 0, 0] },

                { text: '\n' },

                { text: 'Atentamente,', style: 'pLeft' },


            ],

            styles: {
                head: { fontSize: 10, alignment: 'center' },
                headBold: { fontSize: 10, alignment: 'center', bold: true },

                title: { fontSize: 14, bold: true, alignment: 'center', margin: [0, 2, 0, 2] },

                dateRight: { fontSize: 10.5, alignment: 'right', margin: [0, 4, 0, 10] },

                pLeft: { fontSize: 11, alignment: 'left', lineHeight: 1.3 },
                pLeftBold: { fontSize: 11, alignment: 'left', bold: true, lineHeight: 1.3 },

                footer: { fontSize: 9, alignment: 'center', margin: [0, 10, 0, 0] }
            }
        };
    }

};
