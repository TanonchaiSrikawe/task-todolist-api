import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('task_status')
export class Status {
  @PrimaryGeneratedColumn()
  task_status_id!: number;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
  })
  task_status_title!: string;

  @Column({
    type: 'int',
    nullable: true,
  })
  task_status_order?: number;
}
