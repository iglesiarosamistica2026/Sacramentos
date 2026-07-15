import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsuarioEntity } from './entities/usuario.entity';
import { UsuarioRepository } from '../../domain/repositories/UsuarioRepository';
import { Usuario } from '../../domain/entities/Usuario';

@Injectable()
export class UsuarioRepositoryImpl implements UsuarioRepository {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly ormRepo: Repository<UsuarioEntity>,
  ) { }

  async crear(usuario: Usuario): Promise<Usuario> {
    const nuevoEntity = new UsuarioEntity();
    nuevoEntity.nombre = usuario.nombre;
    nuevoEntity.correo = usuario.correo;
    nuevoEntity.contrasena = usuario.contrasena;
    nuevoEntity.rol = usuario.rol;

    const guardado = await this.ormRepo.save(nuevoEntity);
    return new Usuario(
      guardado.id,
      guardado.nombre,
      guardado.correo,
      guardado.contrasena,
      guardado.rol,
    );
  }


  async buscarPorId(id: number): Promise<Usuario | null> {
    const encontrado = await this.ormRepo.findOne({ where: { id } });
    if (!encontrado) return null;
    return new Usuario(
      encontrado.id,
      encontrado.nombre,
      encontrado.correo,
      encontrado.contrasena,
      encontrado.rol,
    );
  }

  async buscarPorCorreo(correo: string): Promise<Usuario | null> {
    const encontrado = await this.ormRepo.findOne({ where: { correo } });
    if (!encontrado) return null;
    return new Usuario(
      encontrado.id,
      encontrado.nombre,
      encontrado.correo,
      encontrado.contrasena,
      encontrado.rol,
    );
  }

  async buscarPorLogin(login: string): Promise<Usuario | null> {
    const encontrado = await this.ormRepo
      .createQueryBuilder('u')
      .where('LOWER(u.correo) = LOWER(:login)', { login })
      .orWhere('LOWER(u.nombre) = LOWER(:login)', { login })
      .getOne();

    if (!encontrado) return null;

    return new Usuario(
      encontrado.id,
      encontrado.nombre,
      encontrado.correo,
      encontrado.contrasena,
      encontrado.rol,
    );
  }

  async listar(page = 1, limit = 10): Promise<{ data: Usuario[]; total: number }> {
    const qb = this.ormRepo.createQueryBuilder('u');

    qb.orderBy('u.id', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [rows, total] = await qb.getManyAndCount();

    return {
      data: rows.map((u) => new Usuario(u.id, u.nombre, u.correo, u.contrasena, u.rol)),
      total,
    };
  }


  async actualizar(usuario: Usuario): Promise<void> {
    // Cargar la entidad existente y actualizar sus campos antes de guardar
    const existente = await this.ormRepo.findOne({ where: { id: usuario.id } });
    if (!existente) throw new Error('Usuario no encontrado');

    existente.nombre = usuario.nombre;
    existente.correo = usuario.correo;
    existente.contrasena = usuario.contrasena;
    existente.rol = usuario.rol;

    await this.ormRepo.save(existente);
  }

  async eliminar(id: number): Promise<void> {
    await this.ormRepo.delete(id);
  }
}