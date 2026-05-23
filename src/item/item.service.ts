import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { ErrorService } from 'src/common/custom/handleError';
import { Item } from 'src/item/entities/item.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ItemMemberService } from 'src/item-member/item-member.service';
import { setSearch } from '../common/custom/custom.function';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

@Injectable()
export class ItemService extends ErrorService {
  constructor(
    @InjectRepository(Item)
    private repo: Repository<Item>,
    private member: ItemMemberService,
  ) {
    super();
  }

  async findAll(user_id: number, page: number = 1, limit: number = 10, search: string, sort: string, order: string) {
    try {
      const valid_page = Math.max(page, 1);
      let get_task_item_id = await this.member.findByUserId(user_id, 'task_item_id');

      if (!Array.isArray(get_task_item_id) || (Array.isArray(get_task_item_id) && get_task_item_id.length === 0)) {
        return [];
      }

      get_task_item_id = get_task_item_id.map((item) => item.member_task_item_id);

      const take = Math.min(limit > 0 ? limit : 10, 100);
      const skip = (valid_page - 1) * take;
      const sort_array: (keyof Item)[] = [
        'task_item_id',
        'task_item_title',
        'task_item_detail',
        'task_item_start_date',
        'task_item_end_date',
        'task_item_create_at',
        'task_item_status',
      ];
      const sort_field = sort_array.includes(sort as keyof Item) ? (sort as keyof Item) : 'task_item_id';
      const select_field: string[] = [
        'item.task_item_id',
        'item.task_item_title',
        'item.task_item_detail',
        'item.task_item_start_date',
        'item.task_item_end_date',
        'item.task_item_create_at',
        'item.task_item_status',
      ];
      let query = this.repo
        .createQueryBuilder('item')
        .select(select_field)
        .where('item.task_item_id IN (:...ids)', { ids: get_task_item_id });

      if (search?.trim()) {
        const value = `%${search}%`;
        const array: string[] = ['item.task_item_title', 'item.task_item_detail'];
        const searchParam = setSearch(array);
        query.andWhere(`(${searchParam})`, { value });
      }

      const [data, total] = await query
        .orderBy(`item.${sort_field}`, order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC')
        .skip(skip)
        .take(take)
        .getManyAndCount();

      return {
        data,
        total,
        page: valid_page,
        limit: take,
        total_pages: Math.ceil(total / take),
        total_in_page: data.length,
      };
    } catch (error: unknown) {
      this.handleError(error);
    }
  }

  async addItem(user_id: number, data: CreateItemDto) {
    try {
      if (
        (data.task_item_start_date && !dayjs(data.task_item_start_date, 'YYYY-MM-DD', true).isValid()) ||
        (data.task_item_end_date && !dayjs(data.task_item_end_date, 'YYYY-MM-DD', true).isValid())
      ) {
        throw new BadRequestException('date format must be YYYY-MM-DD');
      }
      if (
        data.task_item_start_date &&
        data.task_item_end_date &&
        dayjs(data.task_item_start_date).isAfter(dayjs(data.task_item_end_date))
      ) {
        throw new BadRequestException('start date must be before end date');
      }
      const response = await this.repo.save(data);

      const add_member_data = {
        task_item_id: response.task_item_id,
        user: [
          {
            task_user_id: user_id,
            task_member_role: 'owner',
          },
        ],
      };
      await this.member.addMember(add_member_data);

      return { task_item_id: response.task_item_id };
    } catch (error) {
      this.handleError(error);
    }
  }

  async editItem(task_item_id: number, data: UpdateItemDto, user_id: number) {
    try {
      const role = await this.member.checkRole(task_item_id, user_id, ['owner']);
      if (!role) {
        throw new ForbiddenException('Only owner can edit item');
      }

      if (
        (data.task_item_start_date && !dayjs(data.task_item_start_date, 'YYYY-MM-DD', true).isValid()) ||
        (data.task_item_end_date && !dayjs(data.task_item_end_date, 'YYYY-MM-DD', true).isValid())
      ) {
        throw new BadRequestException('date format must be YYYY-MM-DD');
      }
      if (
        data.task_item_start_date &&
        data.task_item_end_date &&
        dayjs(data.task_item_start_date).isAfter(dayjs(data.task_item_end_date))
      ) {
        throw new BadRequestException('start date must be before end date');
      }

      await this.repo.update(task_item_id, data);

      return { task_item_id };
    } catch (error) {
      this.handleError(error);
    }
  }

  async delete(task_item_id: number, user_id: number) {
    try {
      const role = await this.member.checkRole(task_item_id, user_id, ['owner']);
      if (!role) {
        throw new ForbiddenException('Only owner can delete item');
      }

      await this.repo.delete(task_item_id);

      return { task_item_id };
    } catch (error) {
      this.handleError(error);
    }
  }
}
