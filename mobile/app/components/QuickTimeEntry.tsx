import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import * as Location from 'expo-location';
import { useOfflineStore } from '../store/offline';

interface QuickTimeEntryProps {
  visible: boolean;
  onClose: () => void;
}

export function QuickTimeEntry({ visible, onClose }: QuickTimeEntryProps) {
  const { projects, addTimeEntry, isOnline } = useOfflineStore();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [clockingIn, setClocingIn] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  useEffect(() => {
    if (visible) {
      getLocation();
    }
  }, [visible]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc);
      }
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const handleClockIn = async (project: any) => {
    const entry = {
      projectId: project.id,
      userId: 'current-user-id', // TODO: Get from auth
      clockIn: new Date().toISOString(),
      clockOut: null,
      latitude: location?.coords.latitude,
      longitude: location?.coords.longitude,
      notes: 'Quick clock-in from mobile',
    };

    await addTimeEntry(entry);
    onClose();
  };

  const handleClockOut = async () => {
    // TODO: Find active time entry and update it
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl p-6 pb-12">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-2xl font-bold">⏱️ Time Entry</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-gray-500 text-lg">✕</Text>
            </TouchableOpacity>
          </View>

          {/* Clock In/Out Toggle */}
          <View className="flex-row bg-gray-100 rounded-xl p-1 mb-6">
            <TouchableOpacity
              onPress={() => setClocingIn(true)}
              className={`flex-1 py-3 rounded-lg ${clockingIn ? 'bg-white shadow' : ''}`}
            >
              <Text className={`text-center font-semibold ${clockingIn ? 'text-green-600' : 'text-gray-600'}`}>
                Clock In
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setClocingIn(false)}
              className={`flex-1 py-3 rounded-lg ${!clockingIn ? 'bg-white shadow' : ''}`}
            >
              <Text className={`text-center font-semibold ${!clockingIn ? 'text-red-600' : 'text-gray-600'}`}>
                Clock Out
              </Text>
            </TouchableOpacity>
          </View>

          {/* Location Status */}
          {location ? (
            <View className="flex-row items-center bg-green-50 p-3 rounded-lg mb-4">
              <Text className="text-green-600 mr-2">📍</Text>
              <Text className="text-green-800 text-sm flex-1">
                Location captured: {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}
              </Text>
            </View>
          ) : (
            <View className="flex-row items-center bg-orange-50 p-3 rounded-lg mb-4">
              <Text className="text-orange-600 mr-2">⚠️</Text>
              <Text className="text-orange-800 text-sm flex-1">Getting location...</Text>
            </View>
          )}

          {/* Project Selection */}
          {clockingIn && (
            <>
              <Text className="text-gray-600 font-semibold mb-3">Select Project</Text>
              <View className="gap-2 max-h-80">
                {projects.length === 0 ? (
                  <Text className="text-gray-400 text-center py-8">
                    No projects available
                  </Text>
                ) : (
                  projects.map((project) => (
                    <TouchableOpacity
                      key={project.id}
                      onPress={() => handleClockIn(project)}
                      className="bg-gray-50 p-4 rounded-xl border border-gray-200"
                      activeOpacity={0.7}
                    >
                      <Text className="font-semibold text-gray-900">{project.name}</Text>
                      {project.location && (
                        <Text className="text-gray-500 text-sm mt-1">📍 {project.location}</Text>
                      )}
                    </TouchableOpacity>
                  ))
                )}
              </View>
            </>
          )}

          {/* Clock Out Button */}
          {!clockingIn && (
            <TouchableOpacity
              onPress={handleClockOut}
              className="bg-red-600 py-4 rounded-xl"
            >
              <Text className="text-white text-center font-bold text-lg">
                Clock Out Now
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}
