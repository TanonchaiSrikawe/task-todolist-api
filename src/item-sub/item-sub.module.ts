import { Module } from '@nestjs/common';
import { ItemSubService } from './item-sub.service';
import { ItemSubController } from './item-sub.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatusModule } from '../status/status.module';
import { ItemMemberModule } from '../item-member/item-member.module';
import { ItemSub } from './entities/item-sub.entity';
import { TaskItemSubAssignee } from './entities/assignee.entity';
import { ItemMember } from 'src/item-member/entities/item-member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ItemSub, TaskItemSubAssignee, ItemMember]), StatusModule, ItemMemberModule],
  controllers: [ItemSubController],
  providers: [ItemSubService],
  exports: [ItemSubService],
})
export class ItemSubModule {}
