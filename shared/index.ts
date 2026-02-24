// Shared types and utilities for FieldOps platform

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role?: string;
  tenantId: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: string;
  startDate?: string;
  endDate?: string;
}

export interface DailyReport {
  id: string;
  date: string;
  projectId: string;
  summary?: string;
  weather?: string;
  status: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category?: string;
  quantity?: number;
}

export interface TimeEntry {
  id: string;
  date: string;
  hours: number;
  projectId: string;
  costCodeId: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
