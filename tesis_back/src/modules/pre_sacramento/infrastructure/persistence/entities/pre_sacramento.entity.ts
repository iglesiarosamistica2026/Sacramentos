import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('certificado_pre_sacramento')
export class PreSacramentoEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'date' })
    fecha: Date;

    @Column({ type: 'varchar', length: 50 })
    tipo_sacramento: string;

    @Column({ type: 'int' })
    persona_sacramento: number;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_parroquial: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_episcopal: string;
}
