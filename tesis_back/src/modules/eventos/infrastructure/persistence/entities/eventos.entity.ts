import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
} from "typeorm";

@Entity('eventos_sac')
export class EventosEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 50 })
    tipo_evento: string;

    @Column({ type: 'date' })
    fecha_evento: Date;

    @Column({ type: 'time' })
    hora_evento: string;

    @Column({ type: 'varchar', length: 50 })
    estado: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    grupo: string | null;
}
