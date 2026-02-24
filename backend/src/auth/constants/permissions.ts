/**
 * Permission definitions for RBAC
 * Format: 'resource:action'
 */
export const PERMISSIONS = {
  // Projects
  PROJECTS_READ: 'projects:read',
  PROJECTS_CREATE: 'projects:create',
  PROJECTS_UPDATE: 'projects:update',
  PROJECTS_DELETE: 'projects:delete',

  // Daily Reports
  DAILY_REPORTS_READ: 'daily-reports:read',
  DAILY_REPORTS_CREATE: 'daily-reports:create',
  DAILY_REPORTS_UPDATE: 'daily-reports:update',
  DAILY_REPORTS_SIGN_OFF: 'daily-reports:sign-off',
  DAILY_REPORTS_DELETE: 'daily-reports:delete',

  // Time Entries
  TIME_ENTRIES_READ: 'time-entries:read',
  TIME_ENTRIES_CREATE: 'time-entries:create',
  TIME_ENTRIES_UPDATE: 'time-entries:update',
  TIME_ENTRIES_DELETE: 'time-entries:delete',

  // Inventory
  INVENTORY_READ: 'inventory:read',
  INVENTORY_CREATE: 'inventory:create',
  INVENTORY_UPDATE: 'inventory:update',
  INVENTORY_CHECKOUT: 'inventory:checkout',
  INVENTORY_CHECKIN: 'inventory:checkin',
  INVENTORY_DELETE: 'inventory:delete',

  // Equipment
  EQUIPMENT_READ: 'equipment:read',
  EQUIPMENT_CREATE: 'equipment:create',
  EQUIPMENT_UPDATE: 'equipment:update',
  EQUIPMENT_DELETE: 'equipment:delete',

  // Safety
  SAFETY_READ: 'safety:read',
  SAFETY_CREATE: 'safety:create',
  SAFETY_UPDATE: 'safety:update',
  SAFETY_DELETE: 'safety:delete',

  // Documents
  DOCUMENTS_READ: 'documents:read',
  DOCUMENTS_CREATE: 'documents:create',
  DOCUMENTS_UPDATE: 'documents:update',
  DOCUMENTS_DELETE: 'documents:delete',

  // Incidents
  INCIDENTS_READ: 'incidents:read',
  INCIDENTS_CREATE: 'incidents:create',
  INCIDENTS_UPDATE: 'incidents:update',
  INCIDENTS_DELETE: 'incidents:delete',

  // Users
  USERS_READ: 'users:read',
  USERS_CREATE: 'users:create',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',

  // Tenants
  TENANTS_READ: 'tenants:read',
  TENANTS_CREATE: 'tenants:create',
  TENANTS_UPDATE: 'tenants:update',
  TENANTS_DELETE: 'tenants:delete',

  // Analytics
  ANALYTICS_READ: 'analytics:read',

  // Admin
  ADMIN_FULL: 'admin:full',
} as const;

/**
 * Default role permissions
 */
export const DEFAULT_ROLE_PERMISSIONS = {
  ADMIN: [
    PERMISSIONS.ADMIN_FULL,
  ],
  PM: [
    // Projects
    PERMISSIONS.PROJECTS_READ,
    PERMISSIONS.PROJECTS_UPDATE,
    // Daily Reports
    PERMISSIONS.DAILY_REPORTS_READ,
    PERMISSIONS.DAILY_REPORTS_CREATE,
    PERMISSIONS.DAILY_REPORTS_UPDATE,
    PERMISSIONS.DAILY_REPORTS_SIGN_OFF,
    // Time Entries
    PERMISSIONS.TIME_ENTRIES_READ,
    PERMISSIONS.TIME_ENTRIES_UPDATE,
    // Inventory
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_UPDATE,
    // Equipment
    PERMISSIONS.EQUIPMENT_READ,
    PERMISSIONS.EQUIPMENT_UPDATE,
    // Safety
    PERMISSIONS.SAFETY_READ,
    PERMISSIONS.SAFETY_UPDATE,
    // Documents
    PERMISSIONS.DOCUMENTS_READ,
    PERMISSIONS.DOCUMENTS_UPDATE,
    // Incidents
    PERMISSIONS.INCIDENTS_READ,
    PERMISSIONS.INCIDENTS_UPDATE,
    // Users
    PERMISSIONS.USERS_READ,
    // Analytics
    PERMISSIONS.ANALYTICS_READ,
  ],
  SUPERINTENDENT: [
    // Projects
    PERMISSIONS.PROJECTS_READ,
    // Daily Reports
    PERMISSIONS.DAILY_REPORTS_READ,
    PERMISSIONS.DAILY_REPORTS_CREATE,
    PERMISSIONS.DAILY_REPORTS_UPDATE,
    // Time Entries
    PERMISSIONS.TIME_ENTRIES_READ,
    PERMISSIONS.TIME_ENTRIES_CREATE,
    PERMISSIONS.TIME_ENTRIES_UPDATE,
    // Inventory
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_CHECKOUT,
    PERMISSIONS.INVENTORY_CHECKIN,
    // Equipment
    PERMISSIONS.EQUIPMENT_READ,
    // Safety
    PERMISSIONS.SAFETY_READ,
    PERMISSIONS.SAFETY_CREATE,
    PERMISSIONS.SAFETY_UPDATE,
    // Documents
    PERMISSIONS.DOCUMENTS_READ,
    // Incidents
    PERMISSIONS.INCIDENTS_READ,
    PERMISSIONS.INCIDENTS_CREATE,
    PERMISSIONS.INCIDENTS_UPDATE,
  ],
  WAREHOUSE_MANAGER: [
    // Inventory
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_CREATE,
    PERMISSIONS.INVENTORY_UPDATE,
    PERMISSIONS.INVENTORY_CHECKOUT,
    PERMISSIONS.INVENTORY_CHECKIN,
    // Equipment
    PERMISSIONS.EQUIPMENT_READ,
    PERMISSIONS.EQUIPMENT_UPDATE,
  ],
  EXECUTIVE: [
    PERMISSIONS.PROJECTS_READ,
    PERMISSIONS.DAILY_REPORTS_READ,
    PERMISSIONS.TIME_ENTRIES_READ,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.EQUIPMENT_READ,
    PERMISSIONS.SAFETY_READ,
    PERMISSIONS.ANALYTICS_READ,
  ],
  USER: [
    // Basic read access
    PERMISSIONS.PROJECTS_READ,
    PERMISSIONS.TIME_ENTRIES_READ,
    PERMISSIONS.TIME_ENTRIES_CREATE,
  ],
} as const;
