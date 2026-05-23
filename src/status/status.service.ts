import { Injectable } from '@nestjs/common';
import { setSearch } from '../common/custom/custom.function';
import { ErrorService } from 'src/common/custom/handleError';
import { Status } from 'src/status/entities/status.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { setFilters } from '../common/custom/custom.function';

@Injectable()
export class StatusService extends ErrorService {
  constructor(
    @InjectRepository(Status)
    private repo: Repository<Status>,
  ) {
    super();
  }

  async findAll(page: number, limit: number, search: string, sort: string, order: string, filters?: string) {
    try {
      const take = Math.min(limit > 0 ? limit : 10, 100);
      const skip = (page - 1) * take;
      const sort_array: (keyof Status)[] = ['task_status_order', 'task_status_id'];
      const sort_field = sort_array.includes(sort as keyof Status) ? (sort as keyof Status) : 'task_status_order';
      const select_field: string[] = ['status.task_status_id', 'status.task_status_title', 'status.task_status_order'];
      let query = this.repo.createQueryBuilder('status').select(select_field);

      if (search?.trim()) {
        const value = `%${search}%`;
        const array: string[] = ['status.task_status_title'];
        const searchParam = setSearch(array);
        query.andWhere(`(${searchParam})`, { value });
      }

      if (filters) {
        const filter_obj = setFilters(filters);
        if (Object.keys(filter_obj).length > 0) {
          for (const key in filter_obj) {
            let value = filter_obj[key].trim();
            if (key === 'task_status_id' && value !== '') {
              const split = value.split('|');
              query.andWhere('status.task_status_id IN (:...status_ids)', { status_ids: split });
            }
          }
        }
      }

      query.orderBy(`status.${sort_field}`, order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC');
      if (limit !== 0) {
        query.skip(skip).take(take);
      }
      const [data, total] = await query.getManyAndCount();
      return {
        data,
        total,
        page,
        limit: take,
        total_pages: Math.ceil(total / take),
        total_in_page: data.length,
      };
    } catch (error: unknown) {
      this.handleError(error);
    }
  }
}
