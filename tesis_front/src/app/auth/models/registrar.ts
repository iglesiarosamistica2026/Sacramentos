export interface PeticionRegister {
    nombre: string;
    correo: string;
    contrasena: string;
    rol: string;
}

export interface RespuestaAuthToken {
    access_token: string;
}
