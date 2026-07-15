import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('solicitud_proclamas')
export class SolicitudProclamasEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'date' })
    fecha: Date;

    @Column({ type: 'varchar', length: 50, nullable: true })
    parroquia: string;

    @Column({ type: 'int' })
    novio: number;

    @Column({ type: 'int' })
    novia: number;

    @Column({ type: 'int', nullable: true })
    parroco_dirigido: number;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_parroquial: string | null;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_episcopal: string | null;
}
