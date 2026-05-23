import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { ItemMemberService } from 'src/item-member/item-member.service';
import { ItemMemberModule } from 'src/item-member/item-member.module';
import { ItemSubModule } from 'src/item-sub/item-sub.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), ItemMemberModule, ItemSubModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
