export class Ministro {
    constructor(
        public readonly id: number,
        public nombres: string,
        public apellidos: string,
        public tipo_ministro: string,
        public fecha_nacimiento: string,
        public telefono: string,
        public correo: string,
        public firma: string,
        public parroquia: string
    ) { }

    static crear(
        nombres: string,
        apellidos: string,
        tipo_ministro: string,
        fecha_nacimiento: string,
        telefono: string,
        correo: string,
        firma: string,
        parroquia: string
    ): Ministro {

        if (
            !nombres ||
            !apellidos ||
            !tipo_ministro ||
            !fecha_nacimiento ||
            !telefono ||
            !correo ||
            !parroquia
        ) {
            throw new Error('Datos inválidos para crear un ministro');
        }

        return new Ministro(
            0, // ID asignado por la BD
            nombres,
            apellidos,
            tipo_ministro,
            fecha_nacimiento,
            telefono,
            correo,
            firma,
            parroquia
        );
    }

    actualizarDatos(
        nombres?: string,
        apellidos?: string,
        tipo_ministro?: string,
        fecha_nacimiento?: string,
        telefono?: string,
        correo?: string,
        firma?: string,
        parroquia?: string
    ): void {

        if (nombres !== undefined) this.nombres = nombres;
        if (apellidos !== undefined) this.apellidos = apellidos;
        if (tipo_ministro !== undefined) this.tipo_ministro = tipo_ministro;
        if (fecha_nacimiento !== undefined) this.fecha_nacimiento = fecha_nacimiento;
        if (telefono !== undefined) this.telefono = telefono;
        if (correo !== undefined) this.correo = correo;
        if (firma !== undefined) this.firma = firma;
        if (parroquia !== undefined) this.parroquia = parroquia;
    }
}
