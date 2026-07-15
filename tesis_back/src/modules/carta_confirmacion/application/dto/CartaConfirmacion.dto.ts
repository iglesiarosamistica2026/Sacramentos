import { CartaConfirmacion } from "../../domain/entities/CartaConfirmacion";

export class CartaConfirmacionDto {

  id: number;
  tipo_sacramento: string;
  fecha: Date;
  persona_sacramento: number;
  vicario_parroquial: string | null;
  vicario_episcopal: string | null;

  static fromDomain(c: CartaConfirmacion): CartaConfirmacionDto {
    const dto = new CartaConfirmacionDto();

    dto.id = c.id;
    dto.tipo_sacramento = c.tipo_sacramento;
    dto.fecha = c.fecha;
    dto.persona_sacramento = c.persona_sacramento;
    dto.vicario_parroquial = c.vicario_parroquial;
    dto.vicario_episcopal = c.vicario_episcopal;

    return dto;
  }
}
