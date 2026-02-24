import { useEffect, useState } from 'react';
import * as SpeechRecognition from 'expo-speech-recognition';

interface VoiceCommand {
  keywords: string[];
  action: () => void;
  description: string;
}

interface UseVoiceCommandsProps {
  commands: VoiceCommand[];
  enabled?: boolean;
}

export function useVoiceCommands({ commands, enabled = false }: UseVoiceCommandsProps) {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<string | null>(null);

  useEffect(() => {
    if (enabled && !isListening) {
      startListening();
    } else if (!enabled && isListening) {
      stopListening();
    }

    return () => {
      if (isListening) {
        stopListening();
      }
    };
  }, [enabled]);

  const startListening = async () => {
    try {
      const { status } = await SpeechRecognition.requestPermissionsAsync();
      if (status !== 'granted') return;

      setIsListening(true);
      
      SpeechRecognition.start({
        lang: 'en-US',
        interimResults: false,
        maxAlternatives: 1,
        continuous: true,
      });

      SpeechRecognition.addSpeechRecognitionListener((event) => {
        if (event.isFinal && event.results?.[0]?.transcript) {
          const transcript = event.results[0].transcript.toLowerCase();
          setLastCommand(transcript);
          processCommand(transcript);
        }
      });
    } catch (error) {
      console.error('Error starting voice commands:', error);
    }
  };

  const stopListening = () => {
    SpeechRecognition.stop();
    setIsListening(false);
  };

  const processCommand = (transcript: string) => {
    for (const command of commands) {
      const matched = command.keywords.some(keyword => 
        transcript.includes(keyword.toLowerCase())
      );
      
      if (matched) {
        command.action();
        break;
      }
    }
  };

  return {
    isListening,
    lastCommand,
    startListening,
    stopListening,
  };
}
