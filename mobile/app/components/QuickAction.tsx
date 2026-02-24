import { TouchableOpacity, Text, View } from 'react-native';

interface QuickActionProps {
  icon: string;
  label: string;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
}

export function QuickAction({ icon, label, onPress, color = 'blue', disabled = false }: QuickActionProps) {
  const colorClasses = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    purple: 'bg-purple-600',
    orange: 'bg-orange-600',
    red: 'bg-red-600',
  }[color] || 'bg-blue-600';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      className={`${colorClasses} p-4 rounded-xl shadow-lg ${disabled ? 'opacity-50' : ''}`}
      activeOpacity={0.7}
    >
      <View className="items-center">
        <Text className="text-4xl mb-2">{icon}</Text>
        <Text className="text-white font-semibold text-center">{label}</Text>
      </View>
    </TouchableOpacity>
  );
}
