import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

@Entity('task_item_sub')
export class ItemSub {
  @PrimaryGeneratedColumn()
  task_item_sub_id!: number;

  @Column({
    type: 'int',
    nullable: false,
  })
  task_item_id!: number;

  @Column({
    type: 'int',
    nullable: false,
  })
  task_status_id!: number;

  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  task_item_sub_title!: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  task_item_sub_detail?: string;

  @Column({
    type: 'varchar',
    nullable: true,
    length: 150,
  })
  task_item_sub_tag?: string;

  @Column({
    type: 'datetime',
    nullable: true,
  })
  task_item_sub_due_date?: Date;
}
