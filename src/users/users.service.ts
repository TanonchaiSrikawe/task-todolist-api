import { Injectable, NotFoundException, InternalServerErrorException, BadRequestException, HttpException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { setSearch, setFilters } from '../common/custom/custom.function';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ErrorService } from 'src/common/custom/handleError';
import * as bcrypt from 'bcrypt';
import { ItemMemberService } from 'src/item-member/item-member.service';
import { ItemSubService } from 'src/item-sub/item-sub.service';

@Injectable()
export class UsersService extends ErrorService {
  constructor(
    @InjectRepository(User)
    private repo: Repository<User>,
    private itemMemberService: ItemMemberService,
    private itemSubService: ItemSubService,
  ) {
    super();
  }

  async findAll(page: number, limit: number, search: string, sort: string, order: string, filters: string) {
    try {
      const take = Math.min(limit > 0 ? limit : 10, 100);
      const skip = (page - 1) * take;
      const sort_array: (keyof User)[] = ['task_user_name', 'task_user_email'];
      const sort_field = sort_array.includes(sort as keyof User) ? (sort as keyof User) : 'task_user_id';
      const select_field: string[] = ['user.task_user_id', 'user.task_user_name', 'user.task_user_email'];

      let query = this.repo.createQueryBuilder('user').select(select_field);
      let active = 1;

      if (search?.trim()) {
        const value = `%${search}%`;
        const array: string[] = ['user.task_user_name', 'user.task_user_email'];
        const searchParam = setSearch(array);
        query.andWhere(`(${searchParam})`, { value });
      }

      if (filters) {
        const filter_obj = setFilters(filters);
        if (Object.keys(filter_obj).length > 0) {
          for (const key in filter_obj) {
            let value = filter_obj[key].trim();
            if (key === 'task_user_active' && value !== '') {
              active = Number(value) === 0 ? 0 : 1;
            }

            if (key === 'skip_member_item_id' && value !== '') {
              const get_member_in_item = await this.itemMemberService.findByUserId(undefined, 'task_user_id', Number(value), 0);
              if (Array.isArray(get_member_in_item) && get_member_in_item.length > 0) {
                const user_ids = get_member_in_item.map((item) => item.member_task_user_id);
                query.andWhere('user.task_user_id NOT IN (:...user_ids)', { user_ids });
              }
            }

            if (key === 'skip_assignee_sub_item_id' && value !== '') {
              const get_assignee_in_sub = await this.itemSubService.findAssigneeInSub(Number(value));
              if (Array.isArray(get_assignee_in_sub) && get_assignee_in_sub.length > 0) {
                const user_ids = get_assignee_in_sub.map((item) => item.task_user_id);
                query.andWhere('user.task_user_id NOT IN (:...user_ids)', { user_ids });
              }
            }
          }
        }
      }

      const [data, total] = await query
        .andWhere('user.task_user_active = :active', { active })
        .orderBy(`user.${sort_field}`, order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC')
        .skip(skip)
        .take(take)
        .getManyAndCount();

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

  async findById(id: number) {
    try {
      const user = await this.repo.findOne({
        where: { task_user_id: id },
        select: ['task_user_id', 'task_user_name', 'task_user_email'],
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return user;
    } catch (error) {
      this.handleError(error);
    }
  }

  async findOneByEmail(email: string) {
    try {
      const user = await this.repo.findOne({
        where: { task_user_email: email },
        select: ['task_user_id', 'task_user_password'],
      });

      return user;
    } catch (error) {
      this.handleError(error);
    }
  }

  async register(registerDto: CreateUserDto) {
    try {
      const check_email = await this.repo.findOne({
        where: { task_user_email: registerDto.task_user_email },
      });

      if (check_email) {
        throw new BadRequestException('อีเมลนี้ถูกใช้งานแล้ว');
      }

      const hashPassword = await bcrypt.hash(registerDto.task_user_password, 12);

      const data = {
        task_user_name: registerDto.task_user_name,
        task_user_email: registerDto.task_user_email,
        task_user_password: hashPassword,
      };
      const response = await this.repo.save(data);

      return { task_user_id: response.task_user_id };
    } catch (error) {
      this.handleError(error, 'Failed to register user');
    }
  }

  // async update(id: number, dto: UpdateUserDto) {
  //   try {
  //     await this.repo.update(id, dto);
  //     return {
  //       data: {
  //         task_user_id: id,
  //       },
  //     };
  //   } catch (error) {
  //     this.handleError(error);
  //   }
  // }

  async remove(id: number) {
    try {
      await this.repo.update(id, { task_user_active: 0 });
      return {
        data: {
          task_user_id: id,
        },
      };
    } catch (error) {
      this.handleError(error);
    }
  }
}
