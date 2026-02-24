import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Decorator to specify required permissions for a route.
 * @param permissions - Array of permission strings (e.g., ['projects:read', 'projects:create'])
 * 
 * Usage:
 * @Permissions('projects:read', 'projects:write')
 * findAll() { ... }
 * 
 * Or require ANY of multiple permission sets:
 * @Permissions(['projects:read', 'admin:full'])
 */
export const Permissions = (...permissions: (string | string[])[]) => {
  // Flatten permissions array and normalize
  const flatPermissions = permissions.flat();
  return SetMetadata(PERMISSIONS_KEY, flatPermissions);
};
