import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { useOfflineStore } from '../store/offline';
import { VoiceTextInput } from './VoiceTextInput';

interface QuickDailyReportProps {
  visible: boolean;
  onClose: () => void;
}

export function QuickDailyReport({ visible, onClose }: QuickDailyReportProps) {
  const { projects, addDailyReport } = useOfflineStore();
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [weather, setWeather] = useState('clear');
  const [manpower, setManpower] = useState('');

  const weatherOptions = [
    { value: 'clear', icon: '☀️', label: 'Clear' },
    { value: 'cloudy', icon: '☁️', label: 'Cloudy' },
    { value: 'rain', icon: '🌧️', label: 'Rain' },
    { value: 'snow', icon: '❄️', label: 'Snow' },
  ];

  const handleSubmit = async () => {
    if (!selectedProject) return;

    const report = {
      projectId: selectedProject.id,
      date: new Date().toISOString().split('T')[0],
      weather,
      manpower: parseInt(manpower) || 0,
      notes,
      createdBy: 'current-user-id', // TODO: Get from auth
    };

    await addDailyReport(report);
    
    // Reset form
    setSelectedProject(null);
    setNotes('');
    setWeather('clear');
    setManpower('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="bg-blue-600 p-6 pb-8">
          <View className="flex-row justify-between items-center">
            <Text className="text-white text-2xl font-bold">📝 Daily Report</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-white text-lg">✕</Text>
            </TouchableOpacity>
          </View>
          <Text className="text-blue-100 mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        </View>

        <ScrollView className="flex-1 p-4">
          {/* Project Selection */}
          {!selectedProject ? (
            <>
              <Text className="text-gray-600 font-semibold mb-3">Select Project</Text>
              <View className="gap-2">
                {projects.map((project) => (
                  <TouchableOpacity
                    key={project.id}
                    onPress={() => setSelectedProject(project)}
                    className="bg-white p-4 rounded-xl border border-gray-200"
                  >
                    <Text className="font-semibold text-gray-900">{project.name}</Text>
                    {project.location && (
                      <Text className="text-gray-500 text-sm mt-1">📍 {project.location}</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : (
            <>
              {/* Selected Project */}
              <View className="bg-white p-4 rounded-xl border border-blue-200 mb-4">
                <Text className="text-gray-600 text-sm mb-1">Project</Text>
                <Text className="font-bold text-gray-900">{selectedProject.name}</Text>
                <TouchableOpacity onPress={() => setSelectedProject(null)}>
                  <Text className="text-blue-600 text-sm mt-2">Change project</Text>
                </TouchableOpacity>
              </View>

              {/* Weather */}
              <Text className="text-gray-600 font-semibold mb-3">Weather</Text>
              <View className="flex-row gap-2 mb-6">
                {weatherOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() => setWeather(option.value)}
                    className={`flex-1 p-4 rounded-xl border-2 ${
                      weather === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
                    }`}
                  >
                    <Text className="text-3xl text-center mb-1">{option.icon}</Text>
                    <Text className={`text-center text-sm font-medium ${
                      weather === option.value ? 'text-blue-600' : 'text-gray-600'
                    }`}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Manpower */}
              <Text className="text-gray-600 font-semibold mb-2">Workers On Site</Text>
              <TextInput
                value={manpower}
                onChangeText={setManpower}
                placeholder="0"
                keyboardType="number-pad"
                className="bg-white p-4 rounded-xl border border-gray-200 text-gray-900 text-lg mb-6"
              />

              {/* Notes */}
              <VoiceTextInput
                value={notes}
                onChangeText={setNotes}
                label="Notes"
                placeholder="What happened today? Tap microphone to speak or type..."
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                showVoiceButton={true}
              />

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!selectedProject}
                className={`py-4 rounded-xl ${
                  selectedProject ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <Text className="text-white text-center font-bold text-lg">
                  Submit Report
                </Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}
