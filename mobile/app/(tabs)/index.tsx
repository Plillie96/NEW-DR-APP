import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import { useOfflineStore } from '../store/offline';
import { QuickAction } from '../components/QuickAction';
import { PhotoCapture } from '../components/PhotoCapture';
import { QuickTimeEntry } from '../components/QuickTimeEntry';
import { QuickDailyReport } from '../components/QuickDailyReport';
import { FloatingActionButton } from '../components/FloatingActionButton';
import { VoiceReport } from '../components/VoiceReport';
import { VoiceCommandsModal } from '../components/VoiceCommandsModal';

export default function DashboardScreen() {
  const { 
    projects, 
    dailyReports, 
    timeEntries, 
    inventory,
    isOnline,
    syncQueueCount,
    syncStatus,
    loadCachedData,
    syncAll 
  } = useOfflineStore();

  const [showPhotoCapture, setShowPhotoCapture] = useState(false);
  const [showTimeEntry, setShowTimeEntry] = useState(false);
  const [showDailyReport, setShowDailyReport] = useState(false);
  const [showVoiceReport, setShowVoiceReport] = useState(false);
  const [showVoiceCommands, setShowVoiceCommands] = useState(false);

  useEffect(() => {
    loadCachedData();
  }, []);

  const handlePhotoCapture = (photo: { uri: string; timestamp: number }) => {
    console.log('Photo captured:', photo);
    // TODO: Add to photos array or attach to report
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-blue-600 p-6 pb-8">
        <Text className="text-white text-2xl font-bold mb-2">FieldOps</Text>
        <Text className="text-blue-100">Mobile Dashboard</Text>
      </View>

      {/* Status Card */}
      <View className="mx-4 -mt-4 mb-4">
        <View className={`p-4 rounded-lg shadow ${isOnline ? 'bg-white' : 'bg-orange-50'}`}>
          <View className="flex-row justify-between items-center">
            <View>
              <Text className={`font-semibold ${isOnline ? 'text-green-600' : 'text-orange-600'}`}>
                {isOnline ? '🟢 Online' : '🔴 Offline Mode'}
              </Text>
              {syncStatus && (
                <Text className="text-gray-600 text-sm mt-1">{syncStatus.message}</Text>
              )}
            </View>
            {syncQueueCount > 0 && (
              <View className="bg-orange-100 px-3 py-1 rounded-full">
                <Text className="text-orange-800 font-semibold text-sm">
                  {syncQueueCount} pending
                </Text>
              </View>
            )}
          </View>
          {!isOnline && syncQueueCount > 0 && (
            <Text className="text-gray-500 text-xs mt-2">
              Changes will sync automatically when online
            </Text>
          )}
          {isOnline && (
            <TouchableOpacity 
              onPress={syncAll}
              className="mt-3 bg-blue-600 py-2 rounded-lg"
            >
              <Text className="text-white text-center font-semibold">
                Sync Now
              </Text>
            </TouchableOpacity>
          )}
        </Vie

      {/* Voice Command Launcher */}
      <TouchableOpacity
        onPress={() => setShowVoiceCommands(true)}
        className="mx-4 mb-4 bg-gradient-to-r from-purple-600 to-blue-600 p-4 rounded-xl shadow-lg"
      >
        <View className="flex-row items-center justify-center gap-2">
          <Text className="text-3xl">🎤</Text>
          <Text className="text-white font-bold text-lg">Voice Commands</Text>
        </View>
        <Text className="text-white/80 text-center text-sm mt-1">
          Tap and speak to navigate hands-free
        </Text>
      </TouchableOpacity>w>
      </View>

      {/* Stats Grid */}
      <View className="px-4 gap-3">
        <View className="bg-white p-4 rounded-lg shadow-sm">
          <Text className="text-gray-600 text-sm mb-1">Cached Projects</Text>
          <Text className="text-3xl font-bold text-blue-600">{projects.length}</Text>
          <Text className="text-gray-500 text-xs mt-1">Last 5 active</Text>
        </View>
        
        <View className="bg-white p-4 rounded-lg shadow-sm">
          <Text className="text-gray-600 text-sm mb-1">Daily Reports</Text>
          <Text className="text-3xl font-bold text-green-600">{dailyReports.length}</Text>
          <Text className="text-gray-500 text-xs mt-1">
            {dailyReports.filter(r => r._pending).length} pending upload
          </Text>
        </View>

        <View className="bg-white p-4 rounded-lg shadow-sm">
          <Text className="text-gray-600 text-sm mb-1">Time Entries</Text>
          <Text className="text-3xl font-bold text-purple-600">{timeEntries.length}</Text>
          <Text className="text-gray-500 text-xs mt-1">
            {timeEntries.filter(e => e._pending).length} pending upload
          </Text>
        </View>

        <View className="bg-white p-4 rounded-lg shadow-sm">
          <Text className="text-gray-600 text-sm mb-1">Inventory Items</Text>
          <Text className="text-3xl font-bold text-orange-600">{inventory.length}</Text>
          <Text className="text-gray-500 text-xs mt-1">Cached locally</Text>
        </View>
      </View>

      {/* Quick Actions Grid */}
      <View className="p-4">
        <Text className="text-lg font-bold mb-4">⚡ Quick Actions</Text>
        <View className="grid grid-cols-2 gap-3">
          <QuickAction
            icon="📸"
            label="Take Photo"
            color="blue"
            onPress={() => setShowPhotoCapture(true)}
          />
          
          <QuickAction
            icon="⏱️"
            label="Clock In/Out"
            color="green"
            onPress={() => setShowTimeEntry(true)}
          />
          
          <QuickAction
            icon="Type Report"
            color="purple"
            onPress={() => setShowDailyReport(true)}
          />
          
          <QuickAction
            icon="🎤"
            label="Voice Report"
            color="red"
            onPress={() => setShowVoiceReport(true)
            onPress={() => {}}
          />
        </View>
      </View>

      {/* Modals */}
      <PhotoCapture
        visible={showPhotoCapture}
        onClose={() => setShowPhotoCapture(false)}
        onCapture={handlePhotoCapture}
      />
      
      <QuickTimeEntry
        visible={showTimeEntry}
        onClose={() => setShowTimeEntry(false)}
      />
      
      <QuickDailyReport
        visible={showDailyReport}
        onClose={() => setShowDailyReport(false)}
      />
<VoiceReport
        visible={showVoiceReport}
        onClose={() => setShowVoiceReport(false)}
      />

      
      {/* Floating Action Button for quick photo */}
      <FloatingActionButton
        icon="📸"
        onPress={() => setShowPhotoCapture(true)}
      />
    </ScrollView>
  );
}

