import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no permissions required, allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Fetch user with role and permissions
    const userWithRole = await this.prisma.user.findUnique({
      where: { id: user.sub },
      include: {
        role: true,
      },
    });

    if (!userWithRole || !userWithRole.role) {
      throw new ForbiddenException('User role not found');
    }

    const userPermissions = userWithRole.role.permissions || [];

    // Check if user has any of the required permissions
    const hasPermission = requiredPermissions.some(
      (permission) =>
        userPermissions.includes(permission) ||
        userPermissions.includes('admin:full'), // admin:full bypasses all checks
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        `Insufficient permissions. Required: ${requiredPermissions.join(', ')}`,
      );
    }

    return true;
  }
}
