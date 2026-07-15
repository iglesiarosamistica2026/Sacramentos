import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('certificado_charla_bautizo')
export class CharlaBautizoEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'date' })
    fecha: Date;

    @Column({ type: 'varchar', length: 50, nullable: true })
    parroquia: string;

    @Column({ type: 'int' })
    feligres_bautizar: number;


    @Column({ type: 'int', nullable: true })
    madre: number;

    @Column({ type: 'int', nullable: true })
    padre: number;

    @Column({ type: 'int', nullable: true })
    padrino: number;

    @Column({ type: 'int', nullable: true })
    madrina: number;

    @Column({ type: 'varchar' })
    certificado_tipo: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_parroquial: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_episcopal: string;

    @Column({ type: 'varchar', length: 300, nullable: true })
    observacion: string;

}
