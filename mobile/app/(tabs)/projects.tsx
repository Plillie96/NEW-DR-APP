import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useEffect, useState } from 'react';
import { useOfflineStore } from '../store/offline';

export default function ProjectsScreen() {
  const { projects, isOnline, syncStatus, loadCachedData, syncAll } = useOfflineStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCachedData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await syncAll();
    setRefreshing(false);
  };

  return (
    <ScrollView 
      className="flex-1 bg-gray-50"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Status Bar */}
      <View className={`p-3 ${isOnline ? 'bg-green-100' : 'bg-orange-100'}`}>
        <Text className={`text-sm font-medium ${isOnline ? 'text-green-800' : 'text-orange-800'}`}>
          {isOnline ? '🟢 Online' : '🔴 Offline Mode'}
          {syncStatus && ` • ${syncStatus.message}`}
        </Text>
      </View>

      <View className="p-4">
        <Text className="text-2xl font-bold mb-2">Projects</Text>
        <Text className="text-gray-600 mb-6">
          {isOnline ? 'Active projects' : 'Last 5 cached projects'}
        </Text>
        
        {projects.length === 0 ? (
          <View className="bg-white p-8 rounded-lg items-center">
            <Text className="text-gray-500 text-center">
              {isOnline ? 'No active projects' : 'No cached projects available.\nConnect to internet and pull to refresh.'}
            </Text>
          </View>
        ) : (
          <View className="gap-3">
            {projects.map((project) => (
              <TouchableOpacity
                key={project.id}
                className="bg-white p-4 rounded-lg shadow-sm border border-gray-200"
              >
                <View className="flex-row justify-between items-start mb-2">
                  <Text className="text-lg font-semibold text-gray-900 flex-1">
                    {project.name}
                  </Text>
                  <View className={`px-2 py-1 rounded ${
                    project.status === 'active' ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    <Text className={`text-xs font-medium ${
                      project.status === 'active' ? 'text-green-800' : 'text-gray-600'
                    }`}>
                      {project.status}
                    </Text>
                  </View>
                </View>
                
                {project.description && (
                  <Text className="text-gray-600 text-sm mb-2">
                    {project.description}
                  </Text>
                )}
                
                <View className="flex-row gap-4 mt-2">
                  {project.startDate && (
                    <Text className="text-xs text-gray-500">
                      📅 {new Date(project.startDate).toLocaleDateString()}
                    </Text>
                  )}
                  {project.location && (
                    <Text className="text-xs text-gray-500">
                      📍 {project.location}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
