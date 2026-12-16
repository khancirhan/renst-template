import { Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ZodBody, ZodQuery, ZodResponse } from '@repo/nest-common';
import {
    type ItemListItemDto,
    type ItemListQueryDto,
    type ItemListResponseDto,
    type ItemWriteDto,
    itemListItemSchema,
    itemListQuerySchema,
    itemListResponseSchema,
    itemWriteSchema,
} from '@repo/web-schemas';
import { CurrentContext } from '@/auth/decorators/current-context.decorator';
import { RequirePermission } from '@/auth/decorators/require-permission.decorator';
import { ItemService } from '../services/item.service';

/** HTTP only: route, status, permission, validation in and out. Contract: `@repo/web-schemas` item-schemas.ts. */
@Controller('items')
export class ItemController {
    constructor(private readonly itemService: ItemService) {}

    @Get()
    @RequirePermission('items.view')
    @ZodResponse(itemListResponseSchema)
    getAll(
        @CurrentContext() ctx: CurrentContext,
        @ZodQuery(itemListQuerySchema) query: ItemListQueryDto,
    ): Promise<ItemListResponseDto> {
        return this.itemService.getAll(ctx, query);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @RequirePermission('items.add')
    @ZodResponse(itemListItemSchema)
    create(
        @CurrentContext() ctx: CurrentContext,
        @ZodBody(itemWriteSchema) body: ItemWriteDto,
    ): Promise<ItemListItemDto> {
        return this.itemService.create(ctx, body);
    }

    @Patch(':id')
    @RequirePermission('items.edit')
    @ZodResponse(itemListItemSchema)
    update(
        @CurrentContext() ctx: CurrentContext,
        @Param('id', ParseUUIDPipe) id: string,
        @ZodBody(itemWriteSchema) body: ItemWriteDto,
    ): Promise<ItemListItemDto> {
        return this.itemService.update(ctx, id, body);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @RequirePermission('items.delete')
    delete(@CurrentContext() ctx: CurrentContext, @Param('id', ParseUUIDPipe) id: string): Promise<void> {
        return this.itemService.delete(ctx, id);
    }
}
