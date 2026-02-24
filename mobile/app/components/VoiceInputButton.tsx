import { useState, useEffect } from 'react';
import { TouchableOpacity, Text, View, ActivityIndicator } from 'react-native';
import * as SpeechRecognition from 'expo-speech-recognition';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  onAppend?: boolean; // If true, append to existing text; if false, replace
  disabled?: boolean;
}

export function VoiceInputButton({ onTranscript, onAppend = false, disabled = false }: VoiceInputButtonProps) {
  const [isListening, setIsListening] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [isAvailable, setIsAvailable] = useState(false);

  useEffect(() => {
    checkAvailability();
  }, []);

  const checkAvailability = async () => {
    const available = await SpeechRecognition.getAvailableVoiceRecognitionServices();
    setIsAvailable(available.length > 0);
    
    if (available.length > 0) {
      const { status } = await SpeechRecognition.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    }
  };

  const startListening = async () => {
    if (!hasPermission) {
      const { status } = await SpeechRecognition.requestPermissionsAsync();
      if (status !== 'granted') {
        alert('Microphone permission is required for voice input');
        return;
      }
      setHasPermission(true);
    }

    try {
      setIsListening(true);
      
      SpeechRecognition.start({
        lang: 'en-US',
        interimResults: true,
        maxAlternatives: 1,
        continuous: false,
      });

      SpeechRecognition.addSpeechRecognitionListener((event) => {
        if (event.isFinal && event.results?.[0]?.transcript) {
          const transcript = event.results[0].transcript;
          onTranscript(transcript);
          setIsListening(false);
        }
      });
    } catch (error) {
      console.error('Error starting voice recognition:', error);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    SpeechRecognition.stop();
    setIsListening(false);
  };

  if (!isAvailable) {
    return null; // Hide button if speech recognition not available
  }

  return (
    <TouchableOpacity
      onPress={isListening ? stopListening : startListening}
      disabled={disabled}
      className={`p-3 rounded-lg ${
        isListening 
          ? 'bg-red-600' 
          : disabled 
          ? 'bg-gray-300' 
          : 'bg-blue-600'
      }`}
      activeOpacity={0.8}
    >
      <View className="flex-row items-center justify-center gap-2">
        {isListening ? (
          <>
            <View className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <Text className="text-white font-semibold">Listening...</Text>
          </>
        ) : (
          <>
            <Text className="text-2xl">🎤</Text>
            <Text className="text-white font-semibold">Tap to speak</Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}
