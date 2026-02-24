import { create } from 'zustand';
import { StorageService } from '../services/storage';
import { SyncService, SyncStatus } from '../services/sync';

interface OfflineStore {
  // Network status
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;

  // Sync status
  syncStatus: SyncStatus | null;
  setSyncStatus: (status: SyncStatus | null) => void;

  // Cached data
  projects: any[];
  dailyReports: any[];
  timeEntries: any[];
  inventory: any[];

  // Actions
  loadCachedData: () => Promise<void>;
  syncAll: () => Promise<void>;
  
  // Project actions
  setProjects: (projects: any[]) => void;
  
  // Daily report actions
  setDailyReports: (reports: any[]) => void;
  addDailyReport: (report: any) => Promise<void>;
  
  // Time entry actions
  setTimeEntries: (entries: any[]) => void;
  addTimeEntry: (entry: any) => Promise<void>;
  
  // Inventory actions
  setInventory: (items: any[]) => void;
  
  // Sync queue count
  syncQueueCount: number;
  updateSyncQueueCount: () => Promise<void>;
}

export const useOfflineStore = create<OfflineStore>((set, get) => ({
  // Initial state
  isOnline: true,
  syncStatus: null,
  projects: [],
  dailyReports: [],
  timeEntries: [],
  inventory: [],
  syncQueueCount: 0,

  setIsOnline: (online) => set({ isOnline: online }),
  
  setSyncStatus: (status) => set({ syncStatus: status }),

  loadCachedData: async () => {
    const [projects, dailyReports, timeEntries, inventory] = await Promise.all([
      StorageService.getCachedProjects(),
      StorageService.getCachedDailyReports(),
      StorageService.getCachedTimeEntries(),
      StorageService.getCachedInventory(),
    ]);

    set({
      projects,
      dailyReports,
      timeEntries,
      inventory,
    });

    await get().updateSyncQueueCount();
  },

  syncAll: async () => {
    await SyncService.syncAll();
    await get().loadCachedData();
  },

  setProjects: (projects) => {
    set({ projects });
    StorageService.cacheProjects(projects);
  },

  setDailyReports: (reports) => {
    set({ dailyReports: reports });
    StorageService.cacheDailyReports(reports);
  },

  addDailyReport: async (report) => {
    const { isOnline, dailyReports } = get();
    
    if (isOnline) {
      // Try to sync immediately
      try {
        const token = await StorageService.getAuthToken();
        const response = await fetch('http://localhost:3000/daily-reports', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(report),
        });

        if (response.ok) {
          const saved = await response.json();
          set({ dailyReports: [saved, ...dailyReports] });
          await StorageService.cacheDailyReports([saved, ...dailyReports]);
          return;
        }
      } catch (error) {
        console.error('Failed to save daily report online:', error);
      }
    }

    // If offline or online sync failed, queue it
    await SyncService.queueDailyReport(report);
    
    // Add to local cache with temp ID
    const tempReport = { ...report, id: `temp_${Date.now()}`, _pending: true };
    set({ dailyReports: [tempReport, ...dailyReports] });
    await StorageService.cacheDailyReports([tempReport, ...dailyReports]);
    await get().updateSyncQueueCount();
  },

  setTimeEntries: (entries) => {
    set({ timeEntries: entries });
    StorageService.cacheTimeEntries(entries);
  },

  addTimeEntry: async (entry) => {
    const { isOnline, timeEntries } = get();
    
    if (isOnline) {
      try {
        const token = await StorageService.getAuthToken();
        const response = await fetch('http://localhost:3000/time-entries', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify(entry),
        });

        if (response.ok) {
          const saved = await response.json();
          set({ timeEntries: [saved, ...timeEntries] });
          await StorageService.cacheTimeEntries([saved, ...timeEntries]);
          return;
        }
      } catch (error) {
        console.error('Failed to save time entry online:', error);
      }
    }

    // Queue for later sync
    await SyncService.queueTimeEntry(entry);
    
    const tempEntry = { ...entry, id: `temp_${Date.now()}`, _pending: true };
    set({ timeEntries: [tempEntry, ...timeEntries] });
    await StorageService.cacheTimeEntries([tempEntry, ...timeEntries]);
    await get().updateSyncQueueCount();
  },

  setInventory: (items) => {
    set({ inventory: items });
    StorageService.cacheInventory(items);
  },

  updateSyncQueueCount: async () => {
    const queue = await StorageService.getSyncQueue();
    set({ syncQueueCount: queue.length });
  },
}));

// Subscribe to sync status updates
SyncService.subscribe((status) => {
  useOfflineStore.getState().setSyncStatus(status);
});
