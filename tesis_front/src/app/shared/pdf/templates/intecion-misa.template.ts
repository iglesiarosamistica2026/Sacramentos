import { AssetKey } from "../services/pdf-assets.service";

export interface IntencionesMisaData {
    fecha: string;
    hora: string;

    accionGracias: string[];
    salud: string[];
    difuntos: string[];

    intencionesEspeciales: string[];
    oraciones: string[];
    avisos: string[];

    backgroundLogo?: string;
}

type Node = any;

export const IntencionesMisaTemplate = {
    type: "INTENCIONES_MISA" as const,

    assetsNeeded: ["LOGO_ARQ"] as AssetKey[],

    applyAssets: (data: IntencionesMisaData, assets: Record<AssetKey, string>) => {
        data.backgroundLogo = assets.LOGO_ARQ;
    },

    build: (d: IntencionesMisaData) => {

        const accionGraciasQuemado =
            "A María Rosa Mística para que interceda por la paz en el Ecuador, y el aumento de las vocaciones " +
            "a la vida sacerdotal, religiosa, misionera y matrimonial";

        const oracionesDifuntosQuemadas = [
            "Dale Señor el descanso eterno y brille para él la luz perpetua, descansen en paz. Amén.",
            "El Alma de todos los fieles difuntos, el alma de N.N. por la misericordia de Dios, descansen en paz. Amén."
        ];
        const clean = (arr?: string[]) =>
            (arr ?? []).filter(x => !!x && String(x).trim().length > 0).map(x => String(x).trim());

        const checkList = (items: string[]) =>
            clean(items).map(i => ({
                text: `✓  ${i}`,
                style: "normalText",
                margin: [0, 2, 0, 2]
            }));

        const crossList = (items: string[]) =>
            clean(items).map(i => ({
                text: `†  ${i}`,
                style: "normalText",
                margin: [0, 2, 0, 2]
            }));

        const sectionHeader = (text: string) => ({
            stack: [
                { text, style: "sectionTitle", alignment: "center", margin: [0, 6, 0, 2] },
                {
                    canvas: [{ type: "line", x1: 0, y1: 0, x2: 230, y2: 0, lineWidth: 1 }],
                    margin: [0, 0, 0, 6]
                }
            ]
        });

        const spacer = (h = 6) => ({ text: " ", margin: [0, h, 0, 0] });

        /**
         * Estima “líneas” para decidir cortes.
         * Ajusta charsPerLine / maxLines para que te quede PERFECTO.
         */
        const estimateLines = (n: Node, charsPerLine = 52) => {
            const t = typeof n?.text === "string" ? n.text : "";
            const s = String(t ?? "").trim();
            if (!s) return 1;
            return Math.max(1, Math.ceil(s.length / charsPerLine));
        };

        /**
         * “Tipo artículo”: llena Izq → Der → nueva hoja → Izq → Der...
         */
        const flowTwoColumns = (nodes: Node[], maxLinesPerColumn = 38, charsPerLine = 52) => {
            const pages: { left: Node[]; right: Node[] }[] = [];

            let page = { left: [] as Node[], right: [] as Node[] };
            let col: "left" | "right" = "left";
            let usedLines = 0;

            const pushPage = () => {
                pages.push(page);
                page = { left: [], right: [] };
                col = "left";
                usedLines = 0;
            };

            for (const node of nodes) {
                const lines = estimateLines(node, charsPerLine);


                if (usedLines + lines > maxLinesPerColumn) {
                    if (col === "left") {
                        col = "right";
                        usedLines = 0;
                    } else {

                        pushPage();
                    }
                }

                page[col].push(node);
                usedLines += lines;
            }

            if (page.left.length || page.right.length) pages.push(page);
            return pages;
        };


        const nodesFlow: Node[] = [
            sectionHeader("ACCIÓN DE GRACIAS"),
            ...checkList([accionGraciasQuemado]),
            ...checkList(d.accionGracias),
            spacer(),

            sectionHeader("POR LA SALUD"),
            ...checkList(d.salud),
            spacer(),

            sectionHeader("DIFUNTOS"),
            ...crossList(d.difuntos),
            ...oracionesDifuntosQuemadas.map(t => ({ text: t, style: "normalText", margin: [0, 4, 0, 4] })),
            spacer(),


            ...(clean(d.intencionesEspeciales).length
                ? [sectionHeader("INTENCIONES ESPECIALES"), ...checkList(d.intencionesEspeciales), spacer()]
                : []),

            ...(clean(d.oraciones).length
                ? [
                    sectionHeader("ORACIONES"),
                    ...clean(d.oraciones).map(o => ({ text: o, style: "normalText", margin: [0, 4, 0, 4] })),
                    spacer()
                ]
                : []),


            // sectionHeader("ORACIÓN POR LOS DIFUNTOS"),
            // ...oracionesDifuntosQuemadas.map(t => ({ text: t, style: "normalText", margin: [0, 4, 0, 4] })),
            // spacer(),

            sectionHeader("AVISOS PARROQUIALES"),
            ...checkList(d.avisos)
        ];

        const MAX_LINES_PER_COLUMN = 32;
        const CHARS_PER_LINE = 50;

        const pages = flowTwoColumns(nodesFlow, MAX_LINES_PER_COLUMN, CHARS_PER_LINE);

        const pagesContent: Node[] = pages.map((p, idx) => ({
            ...(idx > 0 ? { pageBreak: "before" as const } : {}),
            table: {
                widths: ["49%", "2%", "49%"],
                body: [
                    [
                        { stack: p.left, border: [false, false, false, false] },
                        { text: "", border: [false, false, false, false] }, // <-- SIN bordes
                        { stack: p.right, border: [false, false, false, false] }
                    ]
                ]
            },
            layout: {
                defaultBorder: false,

                vLineWidth: (i: number) => (i === 1 ? 1 : 0),

                hLineWidth: () => 0,

                paddingLeft: () => 0,
                paddingRight: () => 0,
                paddingTop: () => 0,
                paddingBottom: () => 0
            }
        }));


        return {
            pageSize: "A4",
            pageMargins: [40, 35, 40, 40],

            background: d.backgroundLogo
                ? (currentPage: number) => ({
                    image: d.backgroundLogo!,
                    width: 420,
                    opacity: 0.08,
                    alignment: "center",
                    margin: [0, 120, 0, 0]
                })
                : undefined,

            content: [
                {
                    columns: [
                        { width: "25%", text: "" },
                        {
                            width: "50%",
                            stack: [
                                { text: "INTENCIONES DE MISA", style: "title" },
                                { text: d.fecha, style: "date" }
                            ],
                            alignment: "center"
                        },
                        {
                            width: "25%",
                            text: d.hora,
                            alignment: "right",
                            style: "time"
                        }
                    ]
                },

                { text: "\n" },

                ...pagesContent
            ],

            styles: {
                title: { fontSize: 16, bold: true, alignment: "center" },
                date: { fontSize: 13, bold: true, alignment: "center", margin: [0, 4, 0, 0] },
                time: { fontSize: 12, bold: true },

                sectionTitle: { fontSize: 12, bold: true },
                normalText: { fontSize: 11, lineHeight: 1.25 }
            }
        };
    }
};