import { Module } from '@nestjs/common';
import { AuthModule } from '@/auth/auth.module';
import { DatabaseModule } from '@/database/database.module';
import { HealthController } from '@/health/controllers/health.controller';
import { ItemModule } from '@/item/item.module';

/** Every module is registered here, in alphabetical order. */
@Module({
    imports: [AuthModule, DatabaseModule, ItemModule],
    controllers: [HealthController],
})
export class AppModule {}
