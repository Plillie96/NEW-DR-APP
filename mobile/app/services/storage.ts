import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  PROJECTS: '@fieldops:projects',
  DAILY_REPORTS: '@fieldops:daily_reports',
  TIME_ENTRIES: '@fieldops:time_entries',
  INVENTORY: '@fieldops:inventory',
  SYNC_QUEUE: '@fieldops:sync_queue',
  AUTH_TOKEN: '@fieldops:auth_token',
  USER: '@fieldops:user',
};

export class StorageService {
  // Projects
  static async getCachedProjects() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PROJECTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting cached projects:', error);
      return [];
    }
  }

  static async cacheProjects(projects: any[]) {
    try {
      // Keep only last 5 projects
      const latest = projects.slice(0, 5);
      await AsyncStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(latest));
    } catch (error) {
      console.error('Error caching projects:', error);
    }
  }

  // Daily Reports
  static async getCachedDailyReports() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_REPORTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting cached daily reports:', error);
      return [];
    }
  }

  static async cacheDailyReports(reports: any[]) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DAILY_REPORTS, JSON.stringify(reports));
    } catch (error) {
      console.error('Error caching daily reports:', error);
    }
  }

  // Time Entries
  static async getCachedTimeEntries() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.TIME_ENTRIES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting cached time entries:', error);
      return [];
    }
  }

  static async cacheTimeEntries(entries: any[]) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TIME_ENTRIES, JSON.stringify(entries));
    } catch (error) {
      console.error('Error caching time entries:', error);
    }
  }

  // Inventory
  static async getCachedInventory() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.INVENTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting cached inventory:', error);
      return [];
    }
  }

  static async cacheInventory(items: any[]) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(items));
    } catch (error) {
      console.error('Error caching inventory:', error);
    }
  }

  // Sync Queue
  static async getSyncQueue() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting sync queue:', error);
      return [];
    }
  }

  static async addToSyncQueue(item: any) {
    try {
      const queue = await this.getSyncQueue();
      queue.push({ ...item, timestamp: Date.now() });
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
    } catch (error) {
      console.error('Error adding to sync queue:', error);
    }
  }

  static async clearSyncQueue() {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify([]));
    } catch (error) {
      console.error('Error clearing sync queue:', error);
    }
  }

  // Auth
  static async getAuthToken() {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  static async setAuthToken(token: string) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch (error) {
      console.error('Error setting auth token:', error);
    }
  }

  static async getUser() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  static async setUser(user: any) {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (error) {
      console.error('Error setting user:', error);
    }
  }

  static async clearAuth() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER);
    } catch (error) {
      console.error('Error clearing auth:', error);
    }
  }

  // Clear all data
  static async clearAll() {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing all data:', error);
    }
  }
}
