export class Feligres {
    constructor(
        public readonly id: number,
        public cedula: string,
        public nombres: string,
        public apellidos: string,
        public fecha_nacimiento: string,
        public ciudad_nacimiento: string,
        public domicilio: string,
        public correo: string,
        public localidad_Nacimiento: string,
        public sexo: string,
        public nacionalidad: string,
    ) { }

    static crear(
        cedula: string,
        nombres: string,
        apellidos: string,
        fecha_nacimiento: string,
        ciudad_nacimiento: string,
        domicilio: string,
        correo: string,
        localidad_Nacimiento: string,
        sexo: string,
        nacionalidad: string,
    ): Feligres {

        if (
            !cedula || !nombres || !apellidos || !fecha_nacimiento ||
            !ciudad_nacimiento || !domicilio || !correo ||
            !localidad_Nacimiento || !sexo || !nacionalidad
        ) {
            throw new Error('Datos inválidos para crear un feligrés');
        }

        return new Feligres(
            0,
            cedula,
            nombres,
            apellidos,
            fecha_nacimiento,
            ciudad_nacimiento,
            domicilio,
            correo,
            localidad_Nacimiento,
            sexo,
            nacionalidad
        );
    }

    actualizarDatos(
        cedula?: string,
        nombres?: string,
        apellidos?: string,
        fecha_nacimiento?: string,
        ciudad_nacimiento?: string,
        domicilio?: string,
        correo?: string,
        localidad_Nacimiento?: string,
        sexo?: string,
        nacionalidad?: string,
    ): void {

        if (
            cedula === undefined &&
            nombres === undefined &&
            apellidos === undefined &&
            fecha_nacimiento === undefined &&
            ciudad_nacimiento === undefined &&
            domicilio === undefined &&
            correo === undefined &&
            localidad_Nacimiento === undefined &&
            sexo === undefined &&
            nacionalidad === undefined
        ) {
            throw new Error('Datos inválidos para actualizar el feligrés');
        }

        if (cedula !== undefined) this.cedula = cedula;
        if (nombres !== undefined) this.nombres = nombres;
        if (apellidos !== undefined) this.apellidos = apellidos;
        if (fecha_nacimiento !== undefined) this.fecha_nacimiento = fecha_nacimiento;
        if (ciudad_nacimiento !== undefined) this.ciudad_nacimiento = ciudad_nacimiento;
        if (domicilio !== undefined) this.domicilio = domicilio;
        if (correo !== undefined) this.correo = correo;
        if (localidad_Nacimiento !== undefined) this.localidad_Nacimiento = localidad_Nacimiento;
        if (sexo !== undefined) this.sexo = sexo;
        if (nacionalidad !== undefined) this.nacionalidad = nacionalidad;
    }

}
