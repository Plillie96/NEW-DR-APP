import { View, Text } from 'react-native';

export default function ProfileScreen() {
  return (
    <View className="flex-1 bg-white p-4">
      <Text className="text-2xl font-bold mb-4">Profile</Text>
      <Text className="text-gray-600">Profile settings here</Text>
    </View>
  );
}
