import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

@Entity('task_item')
export class Item {
  @PrimaryGeneratedColumn()
  task_item_id!: number;

  @Column({
    type: 'varchar',
    nullable: false,
    length: 255,
  })
  task_item_title!: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  task_item_detail?: string;

  @Column({
    type: 'enum',
    enum: ['todo', 'in_progress', 'done'],
    default: 'todo',
    nullable: false,
  })
  task_item_status?: string;

  @Column({
    type: 'datetime',
    transformer: {
      to: (value: string) => value,
      from: (value: Date) => (value ? dayjs(value).format('YYYY-MM-DD') : ''),
    },
    nullable: true,
  })
  task_item_start_date?: Date;

  @Column({
    type: 'datetime',
    transformer: {
      to: (value: string) => value,
      from: (value: Date) => (value ? dayjs(value).format('YYYY-MM-DD') : ''),
    },
    nullable: true,
  })
  task_item_end_date?: Date;

  @Column({
    type: 'datetime',
    transformer: {
      to: (value: string) => value,
      from: (value: Date) => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''),
    },
    nullable: true,
  })
  task_item_close_date?: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    transformer: {
      to: (value: string) => value,
      from: (value: Date) => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''),
    },
  })
  task_item_create_at?: Date;
}
