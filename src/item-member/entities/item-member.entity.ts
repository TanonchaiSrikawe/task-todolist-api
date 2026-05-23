import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';

@Entity('task_item_member')
@Unique(['task_item_id', 'task_user_id', 'task_member_role'])
export class ItemMember {
  @PrimaryGeneratedColumn()
  task_member_id!: number;

  @Column({
    type: 'int',
    nullable: false,
  })
  task_item_id!: number;

  @Column({
    type: 'int',
    nullable: false,
  })
  task_user_id!: number;

  @Column({
    type: 'enum',
    enum: ['owner', 'editor', 'viewer'],
    nullable: false,
    default: 'owner',
  })
  task_member_role!: string;
}
