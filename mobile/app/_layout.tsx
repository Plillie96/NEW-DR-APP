import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useOfflineStore } from './store/offline';
import { SyncService } from './services/sync';

export default function RootLayout() {
  const { setIsOnline, loadCachedData } = useOfflineStore();

  useEffect(() => {
    // Load cached data on app start
    loadCachedData();

    // Monitor network status
    const unsubscribe = NetInfo.addEventListener(state => {
      const online = state.isConnected ?? false;
      setIsOnline(online);
      
      // Auto-sync when coming back online
      if (online) {
        SyncService.syncAll();
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
