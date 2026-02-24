import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import * as SpeechRecognition from 'expo-speech-recognition';
import { useOfflineStore } from '../store/offline';

interface VoiceReportProps {
  visible: boolean;
  onClose: () => void;
}

export function VoiceReport({ visible, onClose }: VoiceReportProps) {
  const { projects, addDailyReport } = useOfflineStore();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [hasPermission, setHasPermission] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [stage, setStage] = useState<'select-project' | 'recording' | 'review'>('select-project');

  useEffect(() => {
    if (visible) {
      checkPermissions();
    } else {
      // Reset state when modal closes
      setStage('select-project');
      setTranscript('');
      setSelectedProject(null);
    }
  }, [visible]);

  const checkPermissions = async () => {
    const { status } = await SpeechRecognition.requestPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const startRecording = async () => {
    if (!hasPermission) {
      const { status } = await SpeechRecognition.requestPermissionsAsync();
      if (status !== 'granted') {
        alert('Microphone permission required');
        return;
      }
      setHasPermission(true);
    }

    try {
      setIsListening(true);
      setStage('recording');
      
      SpeechRecognition.start({
        lang: 'en-US',
        interimResults: true,
        maxAlternatives: 1,
        continuous: true,
      });

      SpeechRecognition.addSpeechRecognitionListener((event) => {
        if (event.results) {
          const latestTranscript = event.results
            .map(result => result.transcript)
            .join(' ');
          setTranscript(latestTranscript);
        }
      });
    } catch (error) {
      console.error('Error starting recording:', error);
      setIsListening(false);
    }
  };

  const stopRecording = () => {
    SpeechRecognition.stop();
    setIsListening(false);
    setStage('review');
  };

  const handleSubmit = async () => {
    if (!selectedProject || !transcript) return;

    const report = {
      projectId: selectedProject.id,
      date: new Date().toISOString().split('T')[0],
      notes: transcript,
      weather: 'clear', // Could be extracted from voice via AI
      manpower: 0, // Could be extracted from voice via AI
      createdBy: 'current-user-id',
      _voiceGenerated: true,
    };

    await addDailyReport(report);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View className="flex-1 bg-gradient-to-br from-blue-600 to-purple-600">
        {/* Header */}
        <View className="p-6 pt-12">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-white text-2xl font-bold">🎤 Voice Report</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-white text-lg">✕</Text>
            </TouchableOpacity>
          </View>
          <Text className="text-blue-100">Hands-free daily reporting</Text>
        </View>

        {/* Content */}
        <View className="flex-1 bg-white rounded-t-3xl p-6">
          {stage === 'select-project' && (
            <>
              <Text className="text-gray-600 font-semibold mb-4">Select Project</Text>
              <ScrollView className="flex-1">
                {projects.map((project) => (
                  <TouchableOpacity
                    key={project.id}
                    onPress={() => {
                      setSelectedProject(project);
                      startRecording();
                    }}
                    className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-3"
                  >
                    <Text className="font-semibold text-gray-900">{project.name}</Text>
                    {project.location && (
                      <Text className="text-gray-500 text-sm mt-1">📍 {project.location}</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}

          {stage === 'recording' && (
            <View className="flex-1 items-center justify-center">
              {/* Recording Animation */}
              <View className="mb-8">
                <View className="w-32 h-32 bg-red-600 rounded-full items-center justify-center animate-pulse">
                  <Text className="text-6xl">🎤</Text>
                </View>
                <View className="flex-row items-center justify-center mt-4 gap-2">
                  <View className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                  <Text className="text-red-600 font-bold text-lg">Recording...</Text>
                </View>
              </View>

              {/* Live Transcript */}
              <View className="bg-gray-50 p-4 rounded-xl w-full mb-8">
                <Text className="text-gray-600 text-sm mb-2">Transcript:</Text>
                <ScrollView className="max-h-40">
                  <Text className="text-gray-900">
                    {transcript || 'Start speaking...'}
                  </Text>
                </ScrollView>
              </View>

              {/* Stop Button */}
              <TouchableOpacity
                onPress={stopRecording}
                className="bg-red-600 px-8 py-4 rounded-full"
              >
                <Text className="text-white font-bold text-lg">⏹ Stop Recording</Text>
              </TouchableOpacity>

              <Text className="text-gray-500 text-sm mt-4 text-center">
                Speak naturally. Describe what happened on site today.
              </Text>
            </View>
          )}

          {stage === 'review' && (
            <>
              <View className="bg-green-50 p-3 rounded-lg mb-4">
                <Text className="text-green-800 font-semibold">✓ Recording Complete</Text>
              </View>

              <Text className="text-gray-600 font-semibold mb-2">Project</Text>
              <Text className="text-gray-900 font-bold mb-4">{selectedProject?.name}</Text>

              <Text className="text-gray-600 font-semibold mb-2">Your Report</Text>
              <ScrollView className="bg-gray-50 p-4 rounded-xl border border-gray-200 max-h-60 mb-6">
                <Text className="text-gray-900">{transcript}</Text>
              </ScrollView>

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => {
                    setStage('select-project');
                    setTranscript('');
                    setSelectedProject(null);
                  }}
                  className="flex-1 bg-gray-200 py-4 rounded-xl"
                >
                  <Text className="text-gray-800 text-center font-semibold">Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setTranscript('');
                    startRecording();
                  }}
                  className="flex-1 bg-blue-600 py-4 rounded-xl"
                >
                  <Text className="text-white text-center font-semibold">Re-record</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSubmit}
                  className="flex-1 bg-green-600 py-4 rounded-xl"
                >
                  <Text className="text-white text-center font-semibold">Submit</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
