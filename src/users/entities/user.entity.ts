import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('task_users')
export class User {
  @PrimaryGeneratedColumn()
  task_user_id!: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  task_user_name!: string;

  @Column({
    type: 'varchar',
    length: 150,
    nullable: false,
  })
  task_user_email!: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  task_user_password!: string;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    nullable: true,
  })
  task_user_create_at?: string;

  @Column({
    type: 'tinyint',
    width: 1,
    default: 1,
    nullable: false,
  })
  task_user_active!: number;
}
