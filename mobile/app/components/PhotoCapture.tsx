import { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Modal } from 'react-native';
import { Camera } from 'expo-camera';

interface PhotoCaptureProps {
  visible: boolean;
  onClose: () => void;
  onCapture: (photo: { uri: string; timestamp: number }) => void;
}

export function PhotoCapture({ visible, onClose, onCapture }: PhotoCaptureProps) {
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [camera, setCamera] = useState<Camera | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const takePicture = async () => {
    if (!camera) return;

    try {
      const photo = await camera.takePictureAsync({
        quality: 0.8,
        base64: false,
      });

      setPreview(photo.uri);
    } catch (error) {
      console.error('Error taking picture:', error);
    }
  };

  const handleConfirm = () => {
    if (preview) {
      onCapture({
        uri: preview,
        timestamp: Date.now(),
      });
      setPreview(null);
      onClose();
    }
  };

  const handleRetake = () => {
    setPreview(null);
  };

  if (!permission) {
    return null;
  }

  if (!permission.granted) {
    return (
      <Modal visible={visible} animationType="slide">
        <View className="flex-1 bg-black items-center justify-center p-6">
          <Text className="text-white text-xl text-center mb-6">
            Camera permission required
          </Text>
          <TouchableOpacity
            onPress={requestPermission}
            className="bg-blue-600 px-8 py-3 rounded-lg"
          >
            <Text className="text-white font-semibold">Grant Permission</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} className="mt-4">
            <Text className="text-white">Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide">
      <View className="flex-1 bg-black">
        {preview ? (
          // Preview mode
          <View className="flex-1">
            <Image source={{ uri: preview }} className="flex-1" resizeMode="contain" />
            
            <View className="absolute bottom-0 left-0 right-0 p-6 bg-black/50">
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={handleRetake}
                  className="flex-1 bg-gray-700 py-4 rounded-xl"
                >
                  <Text className="text-white text-center font-semibold">Retake</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={handleConfirm}
                  className="flex-1 bg-blue-600 py-4 rounded-xl"
                >
                  <Text className="text-white text-center font-semibold">Use Photo</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          // Camera mode
          <>
            <Camera
              ref={(ref) => setCamera(ref)}
              style={{ flex: 1 }}
              type={Camera.Constants.Type.back}
            />
            
            <View className="absolute top-0 left-0 right-0 p-4 flex-row justify-between">
              <TouchableOpacity
                onPress={onClose}
                className="bg-black/50 px-4 py-2 rounded-lg"
              >
                <Text className="text-white font-semibold">Cancel</Text>
              </TouchableOpacity>
            </View>

            <View className="absolute bottom-0 left-0 right-0 p-8 items-center">
              <TouchableOpacity
                onPress={takePicture}
                className="w-20 h-20 bg-white rounded-full border-4 border-gray-300"
                activeOpacity={0.8}
              />
              <Text className="text-white mt-4 text-sm">Tap to capture</Text>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}
