import { TouchableOpacity, Text, View } from 'react-native';

interface FloatingActionButtonProps {
  icon?: string;
  label?: string;
  onPress: () => void;
}

export function FloatingActionButton({ icon = '📸', label, onPress }: FloatingActionButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="absolute bottom-6 right-6 bg-blue-600 rounded-full shadow-2xl"
      style={{
        width: 64,
        height: 64,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      }}
      activeOpacity={0.8}
    >
      <View className="flex-1 items-center justify-center">
        <Text className="text-3xl">{icon}</Text>
        {label && <Text className="text-white text-xs mt-1">{label}</Text>}
      </View>
    </TouchableOpacity>
  );
}
