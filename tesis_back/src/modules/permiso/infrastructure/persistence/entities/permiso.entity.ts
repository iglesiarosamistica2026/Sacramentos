import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('permiso')
export class PermisoEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 50 })
    tipo_sacramento: string;

    @Column({ type: 'date' })
    fecha_permiso: Date;

    @Column({ type: 'varchar', length: 50, nullable: true })
    parroquia_destino: string;

    @Column({ type: 'int', nullable: true })
    parroco_destino: number;

    @Column({ type: 'int', nullable: true })
    persona_sacramento1: number;

    @Column({ type: 'int', nullable: true })
    padre1: number;

    @Column({ type: 'int', nullable: true })
    madre1: number;

    @Column({ type: 'int', nullable: true })
    persona_sacramento2: number;

    @Column({ type: 'varchar', length: 500, nullable: true })
    observacion: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_parroquial: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_episcopal: string;
}
