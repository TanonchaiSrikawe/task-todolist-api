import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';

@Entity('task_item_sub_assignee')
@Unique(['task_item_sub_id', 'task_user_id'])
export class TaskItemSubAssignee {
  @PrimaryGeneratedColumn()
  task_sub_assignee_id!: number;

  @Column({
    type: 'int',
    nullable: false,
  })
  task_item_sub_id!: number;

  @Column({
    type: 'int',
    nullable: false,
  })
  task_user_id!: number;
}
