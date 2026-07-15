import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
} from "typeorm";

@Entity('intenciones')
export class IntencionEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'date' })
    fecha_emision: Date;

    @Column({ type: 'varchar', length: 50 })
    estado: string;

    @Column({ type: 'date' })
    fecha_misa: Date;

    @Column({ type: 'varchar', length: 50, nullable: true })
    motivo_misa: string | null;

    @Column({ type: 'varchar', length: 100, nullable: true })
    persona_ofrece: string | null;

    @Column({ type: 'varchar', length: 50, nullable: true })
    horario_misa: string | null;

    @Column({ type: 'varchar', length: 200, nullable: true })
    detalle_misa: string | null;

    @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
    valor: number | null;
}
