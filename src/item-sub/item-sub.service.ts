import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ItemMemberService } from 'src/item-member/item-member.service';
import { ItemSub } from './entities/item-sub.entity';
import { CreateItemSubDto } from './dto/create-item-sub.dto';
import { UpdateItemSubDto } from './dto/update-item-sub.dto';
import { ErrorService } from 'src/common/custom/handleError';
import { StatusService } from 'src/status/status.service';
import { Status } from 'src/status/entities/status.entity';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { UpdateStatusSubDto } from './dto/update-status-sub.dto';
import { CreateAssigneeDto } from './dto/create-assignee.dto';
import { TaskItemSubAssignee } from './entities/assignee.entity';
import { ItemMember } from '../item-member/entities/item-member.entity';
import { setFilters } from '../common/custom/custom.function';
import { get } from 'http';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

@Injectable()
export class ItemSubService extends ErrorService {
  constructor(
    @InjectRepository(ItemSub)
    private repo: Repository<ItemSub>,
    private status: StatusService,
    private member: ItemMemberService,
    private dataSource: DataSource,
    @InjectRepository(TaskItemSubAssignee)
    private assigneeRepo: Repository<TaskItemSubAssignee>,
    @InjectRepository(ItemMember)
    private memberRepo: Repository<ItemMember>,
  ) {
    super();
  }

  async findAll(task_item_id: number, user_id: number, filters?: string) {
    try {
      const member_in_item = await this.memberRepo.findOne({
        where: { task_item_id, task_user_id: user_id },
      });
      if (!member_in_item) {
        throw new BadRequestException('You are not a member of this item');
      }

      let get_item_sub = this.repo
        .createQueryBuilder('sub')
        .select([
          'sub.task_item_sub_id as task_item_sub_id',
          'sub.task_status_id as task_status_id',
          'sub.task_item_sub_title as task_item_sub_title',
          'IFNULL(sub.task_item_sub_detail, "") as task_item_sub_detail',
          'IFNULL(sub.task_item_sub_tag, "") as task_item_sub_tag',
          'IFNULL(DATE_FORMAT(sub.task_item_sub_due_date, "%Y-%m-%d"), "") as task_item_sub_due_date',
        ])
        .where('sub.task_item_id = :task_item_id', { task_item_id });

      let task_status_id = '';
      if (filters) {
        const filter_obj = setFilters(filters);
        if (Object.keys(filter_obj).length > 0) {
          for (const key in filter_obj) {
            let value = filter_obj[key].trim();
            if (key === 'item_sub_assignee_user_id' && value !== '') {
              const user_ids = value.split('|');
              const assignee_sub_id = await this.assigneeRepo
                .createQueryBuilder('assignee')
                .select('assignee.task_item_sub_id as task_item_sub_id')
                .leftJoin('task_item_sub', 'item', 'item.task_item_sub_id = assignee.task_item_sub_id')
                .where('assignee.task_user_id IN (:...user_ids)', { user_ids })
                .andWhere('item.task_item_id = :task_item_id', { task_item_id })
                .getRawMany();

              let sub_ids = assignee_sub_id.map((item) => item.task_item_sub_id);
              if (sub_ids.length === 0) sub_ids = [0];
              get_item_sub.andWhere('sub.task_item_sub_id IN (:...sub_ids)', { sub_ids });
            }

            if (key === 'task_item_sub_due_date' && value !== '') {
              const split = value.split('_');
              let start_date = split[0];
              let end_date = split[1] ? split[1] : split[0];
              if (
                (start_date && !dayjs(start_date, 'YYYY-MM-DD', true).isValid()) ||
                (end_date && !dayjs(end_date, 'YYYY-MM-DD', true).isValid())
              ) {
                throw new BadRequestException('task_item_sub_due_date format must be YYYY-MM-DD_YYYY-MM-DD or YYYY-MM-DD');
              }

              if (start_date && end_date && dayjs(start_date).isAfter(dayjs(end_date))) {
                start_date = split[1];
                end_date = split[0];
              }
              get_item_sub.andWhere('sub.task_item_sub_due_date BETWEEN :start_date AND :end_date', { start_date, end_date });
            }

            if (key === 'task_status_id' && value !== '') {
              task_status_id = `task_status_id=${value}`;
            }

            if (key === 'task_item_sub_tag' && value !== '') {
              get_item_sub.andWhere('sub.task_item_sub_tag LIKE :tag', { tag: `%${value}%` });
            }
          }
        }
      }

      const get_item_sub_result = await get_item_sub.getRawMany();

      const get_status = (await this.status.findAll(1, 0, '', 'task_status_order', 'ASC', task_status_id)) as { data: Status[] };
      if (Array.isArray(get_status.data) && get_status.data.length > 0) {
        let status_id_object = {};
        get_status.data.forEach((status) => {
          status_id_object[status.task_status_id] = {
            task_status_id: status.task_status_id,
            task_status_title: status.task_status_title,
            task_sub_item: [],
          };
        });

        let get_assignee = [];
        if (Array.isArray(get_item_sub_result) && get_item_sub_result.length > 0) {
          const sub_item_id = get_item_sub_result.map((item) => item.task_item_sub_id);
          get_assignee = await this.assigneeRepo
            .createQueryBuilder('assignee')
            .leftJoin('task_users', 'user', 'user.task_user_id = assignee.task_user_id')
            .select([
              'assignee.task_sub_assignee_id as task_sub_assignee_id',
              'assignee.task_item_sub_id as task_item_sub_id',
              'assignee.task_user_id as task_user_id',
              'user.task_user_name as task_user_name',
            ])
            .where('assignee.task_item_sub_id IN (:...sub_item_id)', {
              sub_item_id,
            })
            .getRawMany();
        }

        const assigneeObj = {};
        if (get_assignee.length > 0) {
          get_assignee.forEach((assignee: { task_item_sub_id: number }) => {
            if (!assigneeObj[assignee?.task_item_sub_id]) {
              assigneeObj[assignee.task_item_sub_id] = [];
            }
            assigneeObj[assignee.task_item_sub_id].push(assignee);
          });
        }

        get_item_sub_result.forEach((item_sub) => {
          if (assigneeObj[item_sub.task_item_sub_id]) {
            item_sub['assignee'] = assigneeObj[item_sub.task_item_sub_id];
          } else {
            item_sub['assignee'] = [];
          }

          if (status_id_object[item_sub.task_status_id]) {
            status_id_object[item_sub.task_status_id].task_sub_item.push(item_sub);
          }
        });

        const data = Object.values(status_id_object);
        return data;
      } else {
        throw new BadRequestException('Status not found, please add status');
      }
    } catch (error) {
      this.handleError(error);
    }
  }

  async addItemSub(data: CreateItemSubDto, user_id: number) {
    try {
      const role = await this.member.checkRole(data.task_item_id, user_id, ['owner', 'editor']);
      if (!role) {
        throw new ForbiddenException('Only owner or editor can add item sub');
      }

      const get_status = (await this.status.findAll(1, 1, '', 'task_status_order', 'ASC')) as { data: Status[] };

      if (!Array.isArray(get_status.data) || (Array.isArray(get_status.data) && get_status.data.length === 0)) {
        throw new BadRequestException('Status not found, please add status');
      }
      data.task_status_id = get_status.data[0].task_status_id;

      const response = await this.repo.save(data);
      return {
        task_item_sub_id: response.task_item_sub_id,
      };
    } catch (error) {
      this.handleError(error);
    }
  }

  async editItem(task_item_sub_id: number, data: UpdateItemSubDto, user_id: number) {
    try {
      const get_item_id = await this.findItemIdBySubId(task_item_sub_id);

      if (!get_item_id) {
        throw new BadRequestException('Item sub not found');
      }

      if (data.task_item_sub_due_date && !dayjs(data.task_item_sub_due_date, 'YYYY-MM-DD', true).isValid()) {
        throw new BadRequestException('date format must be YYYY-MM-DD');
      }

      const role = await this.member.checkRole(get_item_id, user_id, ['owner', 'editor']);
      if (!role) {
        throw new ForbiddenException('Only owner or editor can edit item');
      }
      await this.repo.update(task_item_sub_id, data);

      return { task_item_sub_id };
    } catch (error) {
      this.handleError(error);
    }
  }

  async editStatus(task_item_sub_id: number, data: UpdateStatusSubDto, user_id: number) {
    try {
      const get_item_id = await this.findItemIdBySubId(task_item_sub_id);

      if (!get_item_id) {
        throw new BadRequestException('Item sub not found');
      }

      const get_role = await this.member.getRole(get_item_id, user_id);
      if (get_role.length === 0) {
        throw new BadRequestException('not found role in this item');
      }

      const get_status = (await this.status.findAll(1, 0, '', 'task_status_order', 'ASC')) as { data: Status[] };
      if (!Array.isArray(get_status.data) || (Array.isArray(get_status.data) && get_status.data.length === 0)) {
        throw new BadRequestException('Status not found, please add status');
      }

      if (get_role.includes('owner')) {
        await this.repo.update(task_item_sub_id, data);
        return { task_item_sub_id };
      } else {
        const get_assignee = await this.assigneeRepo.find({
          where: { task_item_sub_id },
          select: { task_user_id: true },
        });
        if (Array.isArray(get_assignee) && get_assignee.length > 0) {
          const assignee_user_id = get_assignee.map((assignee) => assignee.task_user_id);
          if (!assignee_user_id.includes(user_id)) {
            throw new ForbiddenException('Only owner or assignee can edit item status');
          }
        }

        const current_status_id = await this.repo.findOne({
          where: { task_item_sub_id },
          select: ['task_status_id'],
        });
        if (!current_status_id?.task_status_id) {
          throw new BadRequestException('Status not found for this item sub');
        }

        if (current_status_id.task_status_id === data.task_status_id) {
          return { task_item_sub_id };
        }

        const find_index = get_status.data.findIndex((status) => status.task_status_id === current_status_id.task_status_id);
        const get_next_status = get_status.data[find_index + 1];

        if (get_next_status === undefined) {
          throw new ForbiddenException('Editor and Owner can only update status to next step');
        }

        if (data.task_status_id !== get_next_status.task_status_id) {
          throw new ForbiddenException(`Please update status to next step only (next status: ${get_next_status.task_status_title})`);
        }

        await this.repo.update(task_item_sub_id, data);
        return { task_item_sub_id };
      }
    } catch (error) {
      this.handleError(error);
    }
  }

  async delete(task_item_sub_id: number, user_id: number) {
    try {
      const get_item_id = await this.findItemIdBySubId(task_item_sub_id);

      if (!get_item_id) {
        throw new BadRequestException('Item sub not found');
      }

      const role = await this.member.checkRole(get_item_id, user_id, ['owner', 'editor']);
      if (!role) {
        throw new ForbiddenException('Only owner or editor can delete item');
      }

      await this.repo.delete(task_item_sub_id);

      return { task_item_sub_id };
    } catch (error) {
      this.handleError(error);
    }
  }

  async findAssigneeInSub(task_item_sub_id: number) {
    const get_assignee = await this.assigneeRepo
      .createQueryBuilder('assignee')
      .select('assignee.task_user_id as task_user_id')
      .where('assignee.task_item_sub_id = :id', {
        id: task_item_sub_id,
      })
      .getRawMany();

    return get_assignee;
  }

  async addItemSubAssignee(data: CreateAssigneeDto, user_id: number) {
    try {
      const get_item_id = await this.findItemIdBySubId(data.task_item_sub_id);

      if (!get_item_id) {
        throw new BadRequestException('Item sub not found');
      }

      const role = await this.member.checkRole(get_item_id, user_id, ['owner', 'editor']);
      if (!role) {
        throw new ForbiddenException('Only owner or editor can add item sub assignee');
      }

      const get_member = await this.memberRepo.find({
        where: { task_item_id: get_item_id },
        select: ['task_user_id'],
      });
      const member_user_id = get_member.map((member) => member.task_user_id);
      const invalidId = data.task_user_id.find((id) => !member_user_id.includes(id));
      if (invalidId) {
        throw new BadRequestException(`User id ${invalidId} is not a member of this item`);
      }

      const assignee = data.task_user_id.map((user_id) => ({
        task_item_sub_id: data.task_item_sub_id,
        task_user_id: user_id,
      }));

      const response = await this.assigneeRepo.save(assignee);
      const task_sub_assignee_id = response.map((item) => item.task_sub_assignee_id);
      return { task_sub_assignee_id };
    } catch (error) {
      if ((error as any).code === 'ER_DUP_ENTRY') {
        this.handleError(error, 'User is already a assignee of this sub item');
      }
      this.handleError(error);
    }
  }

  async deleteAssignee(task_sub_assignee_id: number, user_id: number) {
    try {
      const task_item_id = await this.dataSource.query(
        'SELECT task_item_id FROM task_item_sub WHERE task_item_sub_id = (SELECT task_item_sub_id FROM task_item_sub_assignee WHERE task_sub_assignee_id = ?) Limit 1',
        [task_sub_assignee_id],
      );

      if (!task_item_id || !task_item_id[0]?.task_item_id) {
        throw new BadRequestException('Item id not found');
      }

      const role = await this.member.checkRole(task_item_id[0].task_item_id, user_id, ['owner', 'editor']);
      if (!role) {
        throw new ForbiddenException('Only owner or editor can delete item');
      }

      await this.dataSource.query('DELETE FROM task_item_sub_assignee WHERE task_sub_assignee_id = ?', [task_sub_assignee_id]);

      return { task_sub_assignee_id };
    } catch (error) {
      this.handleError(error);
    }
  }

  // Custom Function
  private async findItemIdBySubId(task_item_sub_id: number) {
    const item = await this.repo.findOne({
      where: { task_item_sub_id },
      select: { task_item_id: true },
    });

    return item?.task_item_id;
  }
  // Custom Function End
}
