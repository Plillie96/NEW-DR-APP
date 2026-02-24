import NetInfo from '@react-native-community/netinfo';
import { StorageService } from './storage';

const API_BASE_URL = 'http://localhost:3000';

export class SyncService {
  private static syncInProgress = false;
  private static listeners: Array<(status: SyncStatus) => void> = [];

  static subscribe(listener: (status: SyncStatus) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private static notifyListeners(status: SyncStatus) {
    this.listeners.forEach(listener => listener(status));
  }

  static async isOnline(): Promise<boolean> {
    const state = await NetInfo.fetch();
    return state.isConnected ?? false;
  }

  static async syncAll() {
    if (this.syncInProgress) {
      console.log('Sync already in progress');
      return;
    }

    const online = await this.isOnline();
    if (!online) {
      console.log('Device is offline, skipping sync');
      this.notifyListeners({ status: 'offline', message: 'Device is offline' });
      return;
    }

    this.syncInProgress = true;
    this.notifyListeners({ status: 'syncing', message: 'Syncing...' });

    try {
      const token = await StorageService.getAuthToken();
      if (!token) {
        throw new Error('No auth token found');
      }

      // Sync queue first (upload pending changes)
      await this.syncQueue(token);

      // Then fetch fresh data
      await this.fetchProjects(token);
      await this.fetchDailyReports(token);
      await this.fetchTimeEntries(token);
      await this.fetchInventory(token);

      this.notifyListeners({ status: 'success', message: 'Sync complete' });
    } catch (error) {
      console.error('Sync error:', error);
      this.notifyListeners({ 
        status: 'error', 
        message: error instanceof Error ? error.message : 'Sync failed' 
      });
    } finally {
      this.syncInProgress = false;
    }
  }

  private static async syncQueue(token: string) {
    const queue = await StorageService.getSyncQueue();
    
    for (const item of queue) {
      try {
        await this.syncQueueItem(item, token);
      } catch (error) {
        console.error('Error syncing queue item:', error);
        // Keep item in queue if sync fails
        return;
      }
    }

    // Clear queue if all items synced successfully
    await StorageService.clearSyncQueue();
  }

  private static async syncQueueItem(item: any, token: string) {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    const response = await fetch(`${API_BASE_URL}${item.endpoint}`, {
      method: item.method,
      headers,
      body: JSON.stringify(item.data),
    });

    if (!response.ok) {
      throw new Error(`Failed to sync: ${response.statusText}`);
    }

    return response.json();
  }

  private static async fetchProjects(token: string) {
    const response = await fetch(`${API_BASE_URL}/projects?limit=5&status=active`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });

    if (response.ok) {
      const projects = await response.json();
      await StorageService.cacheProjects(projects);
    }
  }

  private static async fetchDailyReports(token: string) {
    const response = await fetch(`${API_BASE_URL}/daily-reports?limit=20`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });

    if (response.ok) {
      const reports = await response.json();
      await StorageService.cacheDailyReports(reports);
    }
  }

  private static async fetchTimeEntries(token: string) {
    const response = await fetch(`${API_BASE_URL}/time-entries?limit=50`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });

    if (response.ok) {
      const entries = await response.json();
      await StorageService.cacheTimeEntries(entries);
    }
  }

  private static async fetchInventory(token: string) {
    const response = await fetch(`${API_BASE_URL}/inventory/items?limit=100`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });

    if (response.ok) {
      const items = await response.json();
      await StorageService.cacheInventory(items);
    }
  }

  // Queue operations for offline mode
  static async queueDailyReport(data: any) {
    await StorageService.addToSyncQueue({
      endpoint: '/daily-reports',
      method: 'POST',
      data,
    });
  }

  static async queueTimeEntry(data: any) {
    await StorageService.addToSyncQueue({
      endpoint: '/time-entries',
      method: 'POST',
      data,
    });
  }

  static async queueInventoryMovement(data: any) {
    await StorageService.addToSyncQueue({
      endpoint: '/inventory/movements',
      method: 'POST',
      data,
    });
  }
}

export interface SyncStatus {
  status: 'offline' | 'syncing' | 'success' | 'error';
  message: string;
}
