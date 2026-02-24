# QR/Barcode Scanning Implementation Guide

## Overview

The FieldOps mobile app now includes comprehensive QR code and barcode scanning capabilities for:
- **Inventory tracking** - scan item QR codes to check in/out
- **Tool crib management** - scan employee badges and tools
- **Equipment tracking** - scan equipment QR codes
- **Offline operations** - QR codes can be processed without network connectivity (queued for sync)

## QR Code Format

All QR codes follow the format: `QR-{TYPE}-{ID}`

**Examples:**
- `QR-INVENTORY-item-12345` - Inventory item
- `QR-EQUIPMENT-equip-67890` - Equipment
- `QR-BADGE-emp-badge-001` - Employee badge
- `QR-TOOL-tool-42` - Tool

## Backend Setup

### 1. Dependencies

The required `qrcode` package is already installed:
```json
{
  "qrcode": "^1.5.3"
}
```

### 2. QR Code Service

Location: `backend/src/utils/qr-code.service.ts`

**Usage in services:**
```typescript
import { QRCodeService } from '../utils/qr-code.service';

constructor(private qrCodeService: QRCodeService) {}

// Generate QR code as PNG
const pngBuffer = await this.qrCodeService.generateQRCodeBuffer(
  'QR-INVENTORY-item-123'
);

// Generate QR code as Data URL (for web display)
const dataUrl = await this.qrCodeService.generateInventoryQRCode('item-123');

// Generate QR code string
const qrString = this.qrCodeService.generateQRCodeString('INVENTORY', 'item-123');
```

### 3. QR Code Endpoints

Location: `backend/src/utils/qr-codes.controller.ts`

**Available endpoints:**
```
GET /qr-codes/inventory/:itemId        → PNG image
GET /qr-codes/equipment/:equipmentId   → PNG image
GET /qr-codes/badge/:badgeId          → PNG image
GET /qr-codes/tool/:toolId            → PNG image
GET /qr-codes/svg/:type/:id           → SVG string (for embedding)
GET /qr-codes/dataurl/:type/:id       → Data URL (for web)
```

**Example:**
```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/qr-codes/inventory/item-12345
```

### 4. Generating QR Codes for Resources

Add QR code generation when creating resources:

**Inventory Items:**
```typescript
// In inventory.service.ts create() method
const qrString = this.qrCodeService.generateQRCodeString('INVENTORY', item.id);
await this.prisma.inventoryItem.update({
  where: { id: item.id },
  data: { qrCode: qrString }
});
```

**Equipment:**
```typescript
const qrString = this.qrCodeService.generateQRCodeString('EQUIPMENT', equipment.id);
await this.prisma.equipment.update({
  where: { id: equipment.id },
  data: { qrCode: qrString }
});
```

## Mobile Setup

### 1. Dependencies

**Required (already installed):**
- `expo` - For barcode scanner API
- `expo-camera` - Camera access

**Built-in Barcode Support:**
Expo's Camera component has built-in barcode scanning via `onBarCodeScanned`. No additional packages needed.

**Supported barcode types:**
- QR codes (primary)
- Code128
- EAN13
- EAN8
- Code39
- DataMatrix
- And many more via Expo API

### 2. Scanner Utilities

Location: `mobile/app/utils/barcode-scanner.ts`

**Available functions:**
```typescript
// Hook for managing scanner state
const { cameraRef, hasPermission, scanned, handleBarcodeScan, resetScanner } = useBarcodeScanner();

// Parse QR code data
const parsed = parseQRCode('QR-INVENTORY-item-123');
// Returns: { type: 'INVENTORY', id: 'item-123', rawData: '...' }

// Handle inventory QR scan
await handleInventoryQRScan(qrData, 'checkout', token);

// Handle tool QR scan
await handleToolQRScan(qrData, 'checkout', token);

// Generate QR code string
const qrString = generateQRCodeString('INVENTORY', 'item-123');
// Returns: 'QR-INVENTORY-item-123'
```

### 3. Scanner Screen

Location: `mobile/app/(tabs)/scanner.tsx`

**Features:**
✅ Real-time camera barcode scanning
✅ Support for QR codes, Code128, EAN13, EAN8, Code39
✅ Visual feedback (scanning frame, status messages)
✅ Error handling and alerts
✅ Manual fallback input for barcode entry
✅ Mode-based operation (inventory vs. tool crib)
✅ Soft auto-resume after scan (2 seconds)

**Usage:**
```typescript
// Navigate to scanner for inventory checkout
navigation.navigate('scanner', { mode: 'inventory', action: 'checkout' });

// Navigate for tool check-in
navigation.navigate('scanner', { mode: 'tool', action: 'checkin' });
```

### 4. Permissions

The scanner automatically requests camera permissions on first use. Users must grant permission for QR scanning to work.

**AndroidManifest.xml already includes:**
```xml
<uses-permission android:name="android.permission.CAMERA" />
```

## Integration Examples

### Example 1: Scan and Checkout Inventory

```typescript
// In InventoryPage.tsx
import { useNavigation } from '@react-navigation/native';

const InventoryPage = () => {
  const navigation = useNavigation();

  const startCheckout = () => {
    navigation.navigate('scanner', {
      mode: 'inventory',
      action: 'checkout',
      onDone: (result) => {
        // Scan completed, inventory checked out
        refreshInventory();
      }
    });
  };

  return (
    <View>
      <TouchableOpacity onPress={startCheckout}>
        <Text>Scan Checkout</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### Example 2: Display QR Code for Item

```typescript
// In InventoryDetails.tsx
import { Image } from 'react-native';

const InventoryDetailsPage = ({ itemId }) => {
  const qrCodeUrl = `/api/qr-codes/inventory/${itemId}`;

  return (
    <Image
      source={{ uri: qrCodeUrl }}
      style={{ width: 200, height: 200 }}
    />
  );
};
```

### Example 3: Print QR Codes

```typescript
// Backend endpoint to generate printable PDF with QR codes
POST /api/inventory/print-qr-codes
{
  "itemIds": ["item-1", "item-2", "item-3"]
}

// Response: PDF file with printable QR code labels
```

## Offline Support

QR scan operations can be queued for offline processing:

```typescript
// If network unavailable, scan is stored locally
const handleBarcodeScan = async (data) => {
  try {
    await handleInventoryQRScan(data, action, token);
  } catch (error) {
    if (!navigator.onLine) {
      // Queue for offline processing
      await storePendingScan({
        type: 'inventory',
        qrCode: data,
        action: action,
        timestamp: Date.now()
      });
    }
  }
};

// Sync when back online
useEffect(() => {
  const syncPendingScans = async () => {
    const pending = await getPendingScans();
    for (const scan of pending) {
      try {
        await handleInventoryQRScan(scan.qrCode, scan.action, token);
        await markScanAsSynced(scan.id);
      } catch (error) {
        console.error('Sync failed:', error);
      }
    }
  };

  if (navigator.onLine) {
    syncPendingScans();
  }
}, []);
```

## Testing

### Test QR Codes

Generate test QR codes:
```bash
# Inventory item
curl -X GET "http://localhost:3001/qr-codes/inventory/test-item-123" > /tmp/inv.png

# Equipment
curl -X GET "http://localhost:3001/qr-codes/equipment/test-equip-456" > /tmp/equip.png
```

### Mobile Testing

1. Start the mobile app
2. Navigate to Scanner tab
3. In test mode, use "Enter QR Code Manually" button
4. Enter: `QR-INVENTORY-test-item-123`
5. Verify successful scan/checkout

## Troubleshooting

### Scanner doesn't open
- **Check:** Camera permissions granted
- **Check:** `expo-camera` package installed
- **Fix:** Run `expo install expo-camera`

### QR codes not scanning
- **Check:** Image is in focus and properly lit
- **Check:** QR code follows `QR-TYPE-ID` format
- **Fix:** Use manual entry fallback

### Backend QR endpoints return 404
- **Check:** `qrcode` package installed in backend
- **Check:** `QRCodesController` is imported in app.module
- **Fix:** Run `npm install` in backend directory

### Scan data doesn't match any resource
- **Check:** Resource exists and has correct QR code
- **Check:** QR code string matches format
- **Fix:** Regenerate QR codes for resources via admin console

## Future Enhancements

- [ ] Batch QR code generation and printing
- [ ] Custom QR code designs (logo, colors)
- [ ] Real-time sync when back online
- [ ] QR code history and audit trail
- [ ] Integration with label printers
- [ ] Mobile deep linking (app:// URLs in QR codes)
- [ ] Employee photo capture during checkout
- [ ] Location tracking at scan time

## References

- [Expo Camera API](https://docs.expo.dev/versions/latest/sdk/camera/)
- [QR Code npm package](https://www.npmjs.com/package/qrcode)
- [NestJS Controllers](https://docs.nestjs.com/controllers)
