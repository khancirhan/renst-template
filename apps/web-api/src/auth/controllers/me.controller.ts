import { Controller, Get } from '@nestjs/common';
import { ZodResponse } from '@repo/nest-common';
import { type SessionDto, sessionSchema } from '@repo/web-schemas';
import { CurrentContext } from '../decorators/current-context.decorator';
import { RequireMember } from '../decorators/require-permission.decorator';
import { SessionService } from '../services/session.service';

@Controller('me')
export class MeController {
    constructor(private readonly sessionService: SessionService) {}

    @Get()
    @RequireMember()
    @ZodResponse(sessionSchema)
    get(@CurrentContext() ctx: CurrentContext): Promise<SessionDto> {
        return this.sessionService.get(ctx);
    }
}
