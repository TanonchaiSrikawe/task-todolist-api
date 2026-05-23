import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { CreateItemMemberDto } from './dto/create-item-member.dto';
import { ErrorService } from 'src/common/custom/handleError';
import { ItemMember } from 'src/item-member/entities/item-member.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ItemMemberService extends ErrorService {
  constructor(
    @InjectRepository(ItemMember)
    private repo: Repository<ItemMember>,
  ) {
    super();
  }

  async findByUserId(task_user_id?: number, column?: string, task_item_id?: number, group_by_role: number = 0) {
    try {
      let set_column: string[] = [
        'member.task_member_id as task_member_id',
        'member.task_item_id as task_item_id',
        'member.task_user_id as task_user_id',
        'member.task_member_role as task_member_role',
        'user.task_user_name as task_user_name',
      ];

      if (column) {
        set_column = column.split(',').map((col) => `member.${col.trim()}`);
      }

      let query = this.repo
        .createQueryBuilder('member')
        .select(set_column)
        .leftJoin('task_users', 'user', 'user.task_user_id = member.task_user_id');

      if (task_user_id) {
        query.where('member.task_user_id = :task_user_id', {
          task_user_id,
        });
      } else if (task_item_id) {
        query.where('member.task_item_id = :task_item_id', {
          task_item_id,
        });
      }

      const response = await query.getRawMany();

      if (task_item_id && group_by_role === 1) {
        const map_role = {
          owner: [],
          editor: [],
          viewer: [],
        };
        response.forEach((item) => {
          if (map_role[item.task_member_role]) {
            map_role[item.task_member_role].push(item);
          }
        });

        return map_role;
      }
      return response;
    } catch (error) {
      this.handleError(error);
    }
  }

  async addMember(data: CreateItemMemberDto, user_id?: number) {
    try {
      if (user_id) {
        const role = await this.checkRole(data.task_item_id, user_id, ['owner']);

        if (!role) {
          throw new ForbiddenException('Only owner can add member');
        }
      }

      const members = data.user.map((user) => ({
        task_item_id: data.task_item_id,
        task_user_id: user.task_user_id,
        task_member_role: user.task_member_role,
      }));
      const response = await this.repo.save(members);
      const task_member_role = response.map((member) => member.task_member_id);
      return { task_member_role };
    } catch (error) {
      if ((error as any).code === 'ER_DUP_ENTRY') {
        this.handleError(error, 'User is already a member of this item');
      }
      this.handleError(error);
    }
  }

  async delete(user_id: number, task_member_id: number) {
    try {
      const member = await this.repo.findOne({
        where: { task_member_id },
        select: ['task_item_id', 'task_member_role'],
      });

      if (!member) {
        throw new NotFoundException('Task member not found');
      }

      const role = await this.checkRole(member.task_item_id, user_id, ['owner']);

      if (!role) {
        throw new ForbiddenException('Only owner can delete member');
      }

      if (member.task_member_role === 'owner') {
        const ownerCount = await this.repo.count({
          where: {
            task_item_id: member.task_item_id,
            task_member_role: 'owner',
          },
        });

        if (ownerCount <= 1) {
          throw new BadRequestException('Cannot delete the last owner of the item');
        }
      }

      await this.repo.delete(task_member_id);
      return { task_member_id };
    } catch (error) {
      this.handleError(error);
    }
  }

  // Custom Function
  async checkRole(task_item_id: number, user_id: number, role_search: string[]) {
    const get_role = await this.repo.find({
      where: {
        task_item_id: task_item_id,
        task_user_id: user_id,
      },
    });
    if (!get_role || get_role.length === 0) {
      return false;
    }

    const roles = get_role.map((item) => item.task_member_role);
    const role_check = roles.some((role) => role_search.includes(role));
    return role_check;
  }

  async getRole(task_item_id: number, user_id: number) {
    const get_role = await this.repo.find({
      where: {
        task_item_id: task_item_id,
        task_user_id: user_id,
      },
    });
    if (!get_role || get_role.length === 0) {
      return [];
    }

    const roles = get_role.map((item) => item.task_member_role);
    return roles;
  }
  // Custom Function End
}
