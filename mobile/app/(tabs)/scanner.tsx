import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Camera } from 'expo-camera';
import { useBarcodeScanner, parseQRCode, handleInventoryQRScan, handleToolQRScan } from '../utils/barcode-scanner';
import { useLocalSearchParams } from 'expo-router';

// Barcode scanner types from Expo Camera
const BarCodeType = {
  qr: 'org.iso.QrCode',
  code128: 'org.iso.Code128',
  code39: 'org.iso.Code39',
  ean13: 'org.iso.EAN13',
  ean8: 'org.iso.EAN8',
  datamatrix: 'org.iso.DataMatrix',
};

export default function ScannerScreen() {
  const params = useLocalSearchParams();
  const mode = (params?.mode as string) || 'inventory'; // inventory, tool
  const action = (params?.action as string) || 'checkout'; // checkout, checkin
  
  const [isScanning, setIsScanning] = useState(true);
  const [loading, setLoading] = useState(false);
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);
  const { cameraRef, hasPermission, scanned, handleBarcodeScan, resetScanner } = useBarcodeScanner();
  const scanTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    return () => {
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
    };
  }, []);

  if (hasPermission === null) {
    return (
      <View className="flex-1 bg-black justify-center items-center">
        <Text className="text-white text-lg">Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View className="flex-1 bg-black justify-center items-center p-4">
        <Text className="text-white text-lg text-center">
          📷 Camera access is required to scan barcodes and QR codes.
        </Text>
        <Text className="text-gray-400 text-center mt-2">
          Please enable camera permissions in your app settings.
        </Text>
      </View>
    );
  }

  /**
   * Handle a barcode/QR code scan
   */
  const onBarcodeScanned = async (scannedData: any) => {
    if (scanned || loading) return;

    try {
      const result = handleBarcodeScan({
        type: scannedData.type,
        data: scannedData.data,
        bounds: scannedData.bounds,
      });

      setLastScannedCode(result.data);
      setLoading(true);

      // Parse and validate QR code
      const parsed = parseQRCode(result.data);
      if (!parsed) {
        Alert.alert('Invalid QR Code', 'The scanned code is not in valid format (QR-TYPE-ID)');
        setLoading(false);
        return;
      }

      // Get auth token from storage
      const token = localStorage.getItem('token') || '';

      // Process based on mode
      if (mode === 'inventory' && parsed.type === 'INVENTORY') {
        const response = await handleInventoryQRScan(result.data, action, token);
        Alert.alert(
          'Success',
          `Item ${action}ed successfully`,
          [
            {
              text: 'Scan Another',
              onPress: () => {
                setLoading(false);
                resetScanner();
              },
            },
          ],
        );
      } else if (mode === 'tool' && (parsed.type === 'TOOL' || parsed.type === 'BADGE')) {
        const response = await handleToolQRScan(result.data, action, token);
        Alert.alert(
          'Success',
          `Tool ${action}ed: ${response.tool?.name || 'Unknown Tool'}`,
          [
            {
              text: 'Scan Another',
              onPress: () => {
                setLoading(false);
                resetScanner();
              },
            },
          ],
        );
      } else {
        Alert.alert(
          'Type Mismatch',
          `This is a ${parsed.type} code, but scanner is in ${mode.toUpperCase()} mode.`,
          [
            {
              text: 'OK',
              onPress: () => {
                setLoading(false);
                resetScanner();
              },
            },
          ],
        );
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      Alert.alert('Scan Error', errorMessage, [
        {
          text: 'OK',
          onPress: () => {
            setLoading(false);
            resetScanner();
          },
        },
      ]);
    }
  };

  return (
    <View className="flex-1">
      {/* Camera View */}
      <Camera
        ref={cameraRef}
        style={{ flex: 1 }}
        type={Camera.Constants.Type.back}
        onBarCodeScanned={isScanning && !loading ? onBarcodeScanned : undefined}
        barCodeScannerSettings={{
          barCodeTypes: [
            BarCodeType.qr,
            BarCodeType.code128,
            BarCodeType.ean13,
            BarCodeType.ean8,
            BarCodeType.code39,
            BarCodeType.datamatrix,
          ],
        }}
      >
        {/* Overlay UI */}
        <View className="flex-1 bg-black bg-opacity-40 justify-center items-center">
          {/* Status Bar */}
          <View className="absolute top-0 left-0 right-0 bg-black bg-opacity-70 py-4 px-4">
            <Text className="text-white text-lg font-bold">
              {mode === 'inventory' ? '📦 Inventory Scanner' : '🔧 Tool Scanner'}
            </Text>
            <Text className="text-gray-300 text-sm">
              {action === 'checkout' ? 'Scanning for checkout' : 'Scanning for check-in'}
            </Text>
          </View>

          {/* Scanning Frame */}
          <View
            className={`w-64 h-64 border-4 ${
              scanned ? 'border-green-500' : 'border-yellow-500'
            } rounded-lg`}
          />

          {/* Instructions */}
          {!scanned && (
            <View className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 py-6 px-4">
              <Text className="text-white text-center text-lg font-semibold">
                Position the QR code within the frame
              </Text>
              <Text className="text-gray-300 text-center text-sm mt-2">
                Scanning will auto-resume in 2 seconds
              </Text>
            </View>
          )}

          {/* Loading Indicator */}
          {loading && (
            <View className="absolute inset-0 bg-black bg-opacity-70 justify-center items-center">
              <ActivityIndicator size="large" color="#FCD34D" />
              <Text className="text-white mt-4">Processing scan...</Text>
            </View>
          )}

          {/* Last Scanned */}
          {lastScannedCode && (
            <View className="absolute top-24 left-4 right-4 bg-blue-600 rounded-lg p-3">
              <Text className="text-white text-xs font-mono">{lastScannedCode}</Text>
            </View>
          )}
        </View>
      </Camera>

      {/* Manual Input Fallback */}
      <View className="bg-gray-100 p-4 border-t border-gray-300">
        <TouchableOpacity
          onPress={() => {
            Alert.prompt(
              'Manual QR Code Entry',
              'Enter QR code (QR-TYPE-ID format):',
              [
                {
                  text: 'Cancel',
                  onPress: () => {},
                  style: 'cancel',
                },
                {
                  text: 'Submit',
                  onPress: (text) => {
                    if (text) {
                      onBarcodeScanned({
                        type: 'manual',
                        data: text,
                      });
                    }
                  },
                },
              ],
              'plain-text',
            );
          }}
          className="bg-blue-600 py-3 px-4 rounded-lg items-center"
        >
          <Text className="text-white font-semibold">Enter QR Code Manually</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
