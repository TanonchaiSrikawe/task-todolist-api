import { Module } from '@nestjs/common';
import { ItemMemberService } from './item-member.service';
import { ItemMemberController } from './item-member.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ItemMember } from './entities/item-member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ItemMember])],
  controllers: [ItemMemberController],
  providers: [ItemMemberService],
  exports: [ItemMemberService],
})
export class ItemMemberModule {}
