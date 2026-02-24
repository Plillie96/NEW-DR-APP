import { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, TextInputProps } from 'react-native';
import { VoiceInputButton } from './VoiceInputButton';

interface VoiceTextInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
  value: string;
  onChangeText: (text: string) => void;
  label?: string;
  showVoiceButton?: boolean;
}

export function VoiceTextInput({
  value,
  onChangeText,
  label,
  showVoiceButton = true,
  ...textInputProps
}: VoiceTextInputProps) {
  const [mode, setMode] = useState<'text' | 'voice'>('text');

  const handleVoiceTranscript = (transcript: string) => {
    // Append voice transcript to existing text with proper spacing
    const newText = value 
      ? `${value} ${transcript}` 
      : transcript;
    onChangeText(newText);
  };

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-gray-600 font-semibold mb-2">{label}</Text>
      )}
      
      {/* Input Mode Toggle */}
      {showVoiceButton && (
        <View className="flex-row bg-gray-100 rounded-lg p-1 mb-2">
          <TouchableOpacity
            onPress={() => setMode('text')}
            className={`flex-1 py-2 rounded ${mode === 'text' ? 'bg-white shadow' : ''}`}
          >
            <Text className={`text-center font-medium ${mode === 'text' ? 'text-blue-600' : 'text-gray-600'}`}>
              ⌨️ Type
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode('voice')}
            className={`flex-1 py-2 rounded ${mode === 'voice' ? 'bg-white shadow' : ''}`}
          >
            <Text className={`text-center font-medium ${mode === 'voice' ? 'text-blue-600' : 'text-gray-600'}`}>
              🎤 Voice
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Text Input */}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        className="bg-white p-4 rounded-xl border border-gray-200 text-gray-900"
        {...textInputProps}
      />

      {/* Voice Input Button */}
      {mode === 'voice' && showVoiceButton && (
        <View className="mt-2">
          <VoiceInputButton
            onTranscript={handleVoiceTranscript}
            onAppend={true}
          />
          {value.length > 0 && (
            <TouchableOpacity
              onPress={() => onChangeText('')}
              className="mt-2 p-2"
            >
              <Text className="text-red-600 text-center text-sm">Clear text</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}
