import { View, Text } from 'react-native';

export default function InventoryScreen() {
  return (
    <View className="flex-1 bg-white p-4">
      <Text className="text-2xl font-bold mb-4">Inventory</Text>
      <Text className="text-gray-600">Inventory items will appear here</Text>
    </View>
  );
}
