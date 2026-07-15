import { AssetKey } from "../services/pdf-assets.service";

export interface CertificadoConfirmacionData {
    fechaEmision: string;
    logoIzq?: string;
    logoDer?: string;

    parroquiaNombre: string;

    // parrocoSuscrito: string;

    confirmado: string;

    lugarNacimiento: string;
    fechaNacimiento: string;

    padre: string;
    madre: string;

    iglesiaBautizo: string;
    fechaBautizo: string;

    parroquiaConfirmacion: string;
    fechaConfirmacion: string;
    ministroConfirmacion: string;

    padrinos: string;
    tomo: string;
    pagina: string;
    numero: string;

    vicarioParroquial: string;
    vicarioEpiscopal: string;
}

export const CertificadoConfirmacionTemplate = {
    type: 'CERTIFICADO_CONFIRMACION' as const,

    assetsNeeded: ['LOGO_ROSA_MISTICA', 'LOGO_ARQ'] as AssetKey[],

    applyAssets: (data: CertificadoConfirmacionData, assets: Record<AssetKey, string>) => {
        data.logoIzq = assets.LOGO_ROSA_MISTICA;
        data.logoDer = assets.LOGO_ARQ;
    },

    build: (d: CertificadoConfirmacionData) => {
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


                { text: 'CERTIFICADO DE CONFIRMACIÓN', style: 'title' },
                { text: d.fechaEmision, style: 'dateRight' },

                { text: '\n' },


                { text: `El suscrito ${d.vicarioParroquial}`, style: 'pLeft' },
                { text: `Párroco de la Iglesia, "${d.parroquiaNombre}"`, style: 'pLeft', margin: [0, 4, 0, 10] },

                {
                    text:
                        'CERTIFICA que, en los archivos de confirmaciones de esta parroquia consta la\n' +
                        `inscripción de ${d.confirmado}`,
                    style: 'pLeft'
                },

                { text: '\n' },

                { text: `Nacido(a) en ${d.lugarNacimiento}, El día ${d.fechaNacimiento}`, style: 'pLeft' },
                { text: `Hijo(a) legítimo(a) de ${d.padre}`, style: 'pLeft', margin: [0, 6, 0, 0] },
                { text: `y de ${d.madre}`, style: 'pLeft' },

                { text: '\n' },

                {
                    text: `Bautizado(a) en la iglesia ${d.iglesiaBautizo}, el día ${d.fechaBautizo}`,
                    style: 'pLeft'
                },

                { text: '\n' },

                {
                    text:
                        `Confirmado (a) en la ${d.parroquiaConfirmacion || ''},\n` +
                        `el día ${d.fechaConfirmacion} por ${d.ministroConfirmacion}`,
                    style: 'pLeft'
                },

                { text: '\n' },

                { text: `Fueron sus padrinos: ${d.padrinos}`, style: 'pLeft', margin: [0, 6, 0, 0] },
                { text: '\n' },

                { text: `Tomo: ${d.tomo}`, style: 'pLeft' },
                { text: `Página: ${d.pagina}`, style: 'pLeft' },
                { text: `Número: ${d.numero}`, style: 'pLeft' },

                { text: '\n' },

                { text: 'Es fiel copia del Original que reposa en nuestros archivos.', style: 'pLeft' },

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
