import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('ministro')
export class MinistroEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 100 })
    nombres: string;

    @Column({ type: 'varchar', length: 100 })
    apellidos: string;

    @Column({ type: 'varchar', length: 50 })
    tipo_ministro: string;

    @Column({ type: 'date', nullable: true })
    fecha_nacimiento: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    telefono: string;

    @Column({ type: 'varchar', length: 150, nullable: true })
    correo: string;

    @Column({ type: 'varchar', length: 200, nullable: true })
    firma: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    parroquia: string;
}
