import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { useState } from 'react';
import { useVoiceCommands } from '../hooks/useVoiceCommands';

interface VoiceCommandsModalProps {
  visible: boolean;
  onClose: () => void;
  onPhotoCapture: () => void;
  onTimeEntry: () => void;
  onDailyReport: () => void;
  onVoiceReport: () => void;
}

export function VoiceCommandsModal({
  visible,
  onClose,
  onPhotoCapture,
  onTimeEntry,
  onDailyReport,
  onVoiceReport,
}: VoiceCommandsModalProps) {
  const [recognizedCommand, setRecognizedCommand] = useState<string | null>(null);

  const commands = [
    {
      keywords: ['photo', 'picture', 'camera', 'take a photo'],
      action: () => {
        setRecognizedCommand('📸 Opening camera...');
        setTimeout(() => {
          onPhotoCapture();
          onClose();
        }, 500);
      },
      description: 'Say "Take a photo" or "Camera"',
    },
    {
      keywords: ['clock in', 'start work', 'punch in', 'time entry'],
      action: () => {
        setRecognizedCommand('⏱️ Opening time entry...');
        setTimeout(() => {
          onTimeEntry();
          onClose();
        }, 500);
      },
      description: 'Say "Clock in" or "Time entry"',
    },
    {
      keywords: ['daily report', 'report', 'type report'],
      action: () => {
        setRecognizedCommand('📝 Opening daily report...');
        setTimeout(() => {
          onDailyReport();
          onClose();
        }, 500);
      },
      description: 'Say "Daily report" or "Report"',
    },
    {
      keywords: ['voice report', 'speak', 'voice', 'dictate'],
      action: () => {
        setRecognizedCommand('🎤 Opening voice report...');
        setTimeout(() => {
          onVoiceReport();
          onClose();
        }, 500);
      },
      description: 'Say "Voice report" or "Dictate"',
    },
    {
      keywords: ['cancel', 'close', 'stop', 'exit'],
      action: () => {
        setRecognizedCommand('Closing...');
        setTimeout(() => onClose(), 500);
      },
      description: 'Say "Cancel" or "Close"',
    },
  ];

  const { isListening, lastCommand } = useVoiceCommands({
    commands,
    enabled: visible,
  });

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/70 justify-end">
        <View className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-t-3xl p-6 pb-12">
          {/* Header */}
          <View className="flex-row justify-between items-center mb-6">
            <View>
              <Text className="text-white text-2xl font-bold">🎤 Voice Commands</Text>
              <Text className="text-purple-100 mt-1">Speak to navigate</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-white text-lg">✕</Text>
            </TouchableOpacity>
          </View>

          {/* Listening Indicator */}
          {isListening && (
            <View className="bg-white/20 p-4 rounded-xl mb-6">
              <View className="flex-row items-center gap-3">
                <View className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <Text className="text-white font-semibold">Listening...</Text>
              </View>
              {lastCommand && (
                <Text className="text-white/80 text-sm mt-2">
                  Heard: "{lastCommand}"
                </Text>
              )}
              {recognizedCommand && (
                <Text className="text-green-300 font-semibold mt-2">
                  ✓ {recognizedCommand}
                </Text>
              )}
            </View>
          )}

          {/* Available Commands */}
          <View className="bg-white rounded-xl p-4">
            <Text className="font-bold text-gray-900 mb-3">Available Commands:</Text>
            {commands.map((cmd, index) => (
              <View key={index} className="mb-3 last:mb-0">
                <Text className="text-gray-600 text-sm">{cmd.description}</Text>
              </View>
            ))}
          </View>

          {/* Manual Actions */}
          <View className="mt-4 gap-2">
            <Text className="text-white/60 text-sm mb-2">Or tap to select:</Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => {
                  onPhotoCapture();
                  onClose();
                }}
                className="flex-1 bg-white/20 p-3 rounded-lg"
              >
                <Text className="text-white text-center">📸</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onTimeEntry();
                  onClose();
                }}
                className="flex-1 bg-white/20 p-3 rounded-lg"
              >
                <Text className="text-white text-center">⏱️</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onDailyReport();
                  onClose();
                }}
                className="flex-1 bg-white/20 p-3 rounded-lg"
              >
                <Text className="text-white text-center">📝</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onVoiceReport();
                  onClose();
                }}
                className="flex-1 bg-white/20 p-3 rounded-lg"
              >
                <Text className="text-white text-center">🎤</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
