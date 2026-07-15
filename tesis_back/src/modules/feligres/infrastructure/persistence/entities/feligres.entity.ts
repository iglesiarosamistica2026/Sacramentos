import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('feligres')
export class FeligresEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 50, unique: true })
    cedula: string;

    @Column({ type: 'varchar', length: 100 })
    nombres: string;

    @Column({ type: 'varchar', length: 100 })
    apellidos: string;

    @Column({ type: 'date', nullable: true })
    fecha_nacimiento: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    ciudad_nacimiento: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    localidad_Nacimiento: string;

    @Column({ type: 'varchar', length: 200, nullable: true })
    domicilio: string;

    @Column({ type: 'varchar', length: 150, nullable: true })
    correo: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    sexo: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    nacionalidad: string;
}
