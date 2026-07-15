export class Usuario {
  constructor(
    public readonly id: number,
    public nombre: string,
    public correo: string,
    public contrasena: string,
    public rol: string,
  ) { }

  static crear(
    nombre: string,
    correo: string,
    contrasena: string,
    rol: string,
  ): Usuario {
    if (!nombre || !correo || !contrasena || !rol) {
      throw new Error('Datos inválidos para crear un usuario');
    }
    return new Usuario(0, nombre, correo, contrasena, rol);
  }

  actualizarDatos(nombre: string, correo: string, contrasena: string, rol: string): void {
    if (!nombre || !correo || !rol) {
      throw new Error('Datos inválidos para actualizar el usuario');
    }

    this.nombre = nombre;
    this.correo = correo;

    this.contrasena = contrasena;

    this.rol = rol;
  }

}
