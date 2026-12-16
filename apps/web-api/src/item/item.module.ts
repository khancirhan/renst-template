import { Module } from '@nestjs/common';
import { ItemController } from './controllers/item.controller';
import { ItemMapper } from './mappers/item.mapper';
import { ItemRepository } from './repositories/item.repository';
import { ItemService } from './services/item.service';

@Module({
    controllers: [ItemController],
    providers: [ItemService, ItemRepository, ItemMapper],
})
export class ItemModule {}
