import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const ActiveFarmId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    // Return either the request-attached farmId (populated by TenantGuard) or the raw header
    return request.farmId || request.headers['x-farm-id'] || null;
  },
);
