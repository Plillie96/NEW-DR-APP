import { Camera } from 'expo-camera';
import { useEffect, useState, useRef } from 'react';

export interface BarcodeScanResult {
  type: string; // 'org.iso.QrCode' | 'org.iso.PDF417' | 'com.google.android.gms.vision.barcode.Barcode'
  data: string; // The actual barcode/QR code value
  bounds?: any;
}

export type BarcodeScanHandler = (result: BarcodeScanResult) => void;

/**
 * Hook for managing barcode/QR code scanning
 */
export const useBarcodeScanner = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const cameraRef = useRef<Camera>(null);

  /**
   * Request camera permissions
   */
  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  /**
   * Handle barcode scanned
   */
  const handleBarcodeScan = (data: BarcodeScanResult) => {
    setScanned(true);
    // Auto-resume after 2 seconds
    setTimeout(() => setScanned(false), 2000);
    return data;
  };

  /**
   * Manual reset of scanned state
   */
  const resetScanner = () => {
    setScanned(false);
  };

  return {
    cameraRef,
    hasPermission,
    scanned,
    handleBarcodeScan,
    resetScanner,
  };
};

/**
 * Parse QR code data to identify the resource type and ID
 * Format: QR-{TYPE}-{ID}
 * Examples: QR-TOOL-ABC123, QR-INVENTORY-XYZ789
 */
export const parseQRCode = (qrData: string) => {
  const match = qrData.match(/^QR-([A-Z-]+)-(.+)$/);
  if (!match) {
    return null;
  }

  return {
    type: match[1], // TOOL, INVENTORY, EQUIPMENT, BADGE, etc
    id: match[2],   // The actual resource ID
    rawData: qrData,
  };
};

/**
 * Check in/out inventory item by QR code
 */
export const handleInventoryQRScan = async (
  qrData: string,
  action: 'checkout' | 'checkin',
  token: string,
) => {
  const parsed = parseQRCode(qrData);
  if (!parsed || parsed.type !== 'INVENTORY') {
    throw new Error('Invalid inventory QR code');
  }

  const response = await fetch(`/api/inventory/movements`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      itemId: parsed.id,
      action: action,
      timestamp: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to process inventory movement');
  }

  return response.json();
};

/**
 * Check in/out tool by QR code (badge or tool barcode)
 */
export const handleToolQRScan = async (
  qrData: string,
  action: 'checkout' | 'checkin',
  token: string,
) => {
  const parsed = parseQRCode(qrData);
  if (!parsed || (parsed.type !== 'TOOL' && parsed.type !== 'BADGE')) {
    throw new Error('Invalid tool QR code');
  }

  const response = await fetch(`/api/tool-crib/${action}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      badgeQrCode: qrData,
      timestamp: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to process tool movement');
  }

  return response.json();
};

/**
 * Get equipment info by QR code
 */
export const getEquipmentByQRCode = async (
  qrData: string,
  token: string,
) => {
  const parsed = parseQRCode(qrData);
  if (!parsed || parsed.type !== 'EQUIPMENT') {
    throw new Error('Invalid equipment QR code');
  }

  const response = await fetch(`/api/equipment/${parsed.id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Equipment not found');
  }

  return response.json();
};

/**
 * Generate QR code string for a resource
 */
export const generateQRCodeString = (type: string, id: string): string => {
  return `QR-${type.toUpperCase()}-${id}`;
};
