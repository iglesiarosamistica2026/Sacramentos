import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('historial_sacramental')
export class HistorialSacramentalEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 50 })
    tipo_sacramento: string;

    @Column({ type: 'date' })
    fecha_sacramento: string;

    @Column({ type: 'varchar', length: 150, nullable: true })
    lugar_sacramento: string;

    @Column({ type: 'int', nullable: true })
    ministro_sacramento: number;

    @Column({ type: 'varchar', length: 50, nullable: true })
    ciudad_sacramento: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    provincia_sacramento: string;

    @Column({ type: 'int', nullable: true })
    persona_sacramento1: number;

    @Column({ type: 'int', nullable: true })
    padre1: number;

    @Column({ type: 'int', nullable: true })
    madre1: number;

    @Column({ type: 'int', nullable: true })
    padrino1: number;

    @Column({ type: 'int', nullable: true })
    padrino2: number;

    @Column({ type: 'int', nullable: true })
    madrina1: number;

    @Column({ type: 'int', nullable: true })
    madrina2: number;

    @Column({ type: 'int', nullable: true })
    testigo1: number;

    @Column({ type: 'int', nullable: true })
    testigo2: number;

    @Column({ type: 'int', nullable: true })
    persona_sacramento2: number;

    @Column({ type: 'int', nullable: true })
    padre2: number;

    @Column({ type: 'int', nullable: true })
    madre2: number;

    @Column({ type: 'varchar', length: 50, nullable: true })
    anio: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    tomo: string;

    @Column({ type: 'varchar', nullable: true })
    pagina: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    acta: string;

    @Column({ type: 'varchar', nullable: true })
    numero: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    lugar_reg_civil: string;


    @Column({ type: 'varchar', length: 100, nullable: true })
    tomo_p: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    pagina_p: string;

    @Column({ type: 'varchar', length: 300, nullable: true })
    detalle_nm: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    fecha_nm: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    lugar_nm: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_episcopal: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    vicario_parroquial: string;
}
