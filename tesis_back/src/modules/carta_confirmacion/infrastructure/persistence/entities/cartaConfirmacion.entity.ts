import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
} from 'typeorm';

@Entity('carta_confirmacion')
export class CartaConfirmacionEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 50 })
    tipo_sacramento: string;

    @Column({ type: 'date' })
    fecha: Date;

    @Column({ type: 'int' })
    persona_sacramento: number;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_parroquial: string | null;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_episcopal: string | null;
}
