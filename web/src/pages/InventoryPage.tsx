import { useState, useEffect, useRef } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { FiPlus, FiTrash2, FiEdit2, FiBox, FiTrendingUp } from 'react-icons/fi';

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category?: string;
  unit?: string;
  type?: string;
  lowStockThreshold?: number;
  reorderPoint?: number;
  qrCode?: string;
  barcode?: string;
  assignments?: Array<{ quantity: number }>;
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [scanCode, setScanCode] = useState('');
  const [scanQuantity, setScanQuantity] = useState(1);
  const [movementType, setMovementType] = useState('check-in');
  const [fromLocationName, setFromLocationName] = useState('');
  const [toLocationName, setToLocationName] = useState('');
  const [scannedItem, setScannedItem] = useState<InventoryItem | null>(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: '',
    unit: 'pieces',
    type: 'asset',
    lowStockThreshold: 5,
    reorderPoint: 20,
  });

  useEffect(() => {
    fetchInventory();
  }, []);

  useEffect(() => {
    if (!isScanning || !videoRef.current) return;

    setScanError('');
    const reader = new BrowserMultiFormatReader();
    codeReaderRef.current = reader;

    const start = async () => {
      try {
        const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current!, (result) => {
          if (result) {
            setScanCode(result.getText());
            setIsScanning(false);
          }
        });
        return controls;
      } catch (err) {
        setScanError('Camera access failed. Check permissions.');
        setIsScanning(false);
      }
    };

    const controlsPromise = start();

    return () => {
      controlsPromise.then(controls => {
        if (controls) controls.stop();
      });
    };
  }, [isScanning]);

  const fetchInventory = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/inventory/items', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to load inventory');
      const data = await response.json();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.sku || !formData.name) {
      setError('SKU and name are required');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const url = editingItemId
        ? `http://localhost:3000/inventory/items/${editingItemId}`
        : 'http://localhost:3000/inventory/items';
      const response = await fetch(url, {
        method: editingItemId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create item');
      }

      setSuccess(editingItemId ? 'Inventory item updated!' : 'Inventory item created!');
      setFormData({
        sku: '',
        name: '',
        category: '',
        unit: 'pieces',
        type: 'asset',
        lowStockThreshold: 5,
        reorderPoint: 20,
      });
      setEditingItemId(null);
      setShowForm(false);
      fetchInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditItem = (item: InventoryItem) => {
    setEditingItemId(item.id);
    setFormData({
      sku: item.sku,
      name: item.name,
      category: item.category || '',
      unit: item.unit || 'pieces',
      type: item.type || 'asset',
      lowStockThreshold: item.lowStockThreshold || 0,
      reorderPoint: item.reorderPoint || 0,
    });
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setFormData({
      sku: '',
      name: '',
      category: '',
      unit: 'pieces',
      type: 'asset',
      lowStockThreshold: 5,
      reorderPoint: 20,
    });
    setShowForm(false);
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Delete this inventory item?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/inventory/items/${itemId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to delete item');
      setSuccess('Item deleted');
      fetchInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting item');
    }
  };

  const handleLookup = async () => {
    if (!scanCode) {
      setError('Enter a SKU, barcode, or QR code');
      return;
    }

    setScanLoading(true);
    setError('');
    setScannedItem(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/inventory/items/lookup?code=${encodeURIComponent(scanCode)}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Item not found');
      const data = await response.json();
      setScannedItem(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setScanLoading(false);
    }
  };

  const handleMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanCode) {
      setError('Enter a SKU, barcode, or QR code');
      return;
    }

    if (movementType === 'transfer' && (!fromLocationName || !toLocationName)) {
      setError('Transfer requires both source and destination locations');
      return;
    }

    if (movementType === 'check-in' && !toLocationName) {
      setError('Check-in requires a destination location');
      return;
    }

    if (movementType === 'check-out' && !fromLocationName) {
      setError('Check-out requires a source location');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/inventory/movements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: scanCode,
          quantity: scanQuantity,
          type: movementType,
          fromLocationName,
          toLocationName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Movement failed');
      }

      setSuccess('Movement logged successfully');
      setScanCode('');
      setScannedItem(null);
      setScanQuantity(1);
      setFromLocationName('');
      setToLocationName('');
      fetchInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Movement failed');
    } finally {
      setSubmitting(false);
    }
  };

  const getTotalQuantity = (item: InventoryItem) =>
    item.assignments?.reduce((sum, a) => sum + a.quantity, 0) || 0;

  const getStockStatus = (quantity: number, low: number, reorder: number) => {
    if (low && quantity <= low) return { color: 'bg-red-100 text-red-800', label: 'Low Stock' };
    if (reorder && quantity > reorder * 2) return { color: 'bg-yellow-100 text-yellow-800', label: 'Overstock' };
    return { color: 'bg-green-100 text-green-800', label: 'In Stock' };
  };

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.category || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: items.length,
    lowStock: items.filter((i) => getTotalQuantity(i) <= (i.lowStockThreshold || 0)).length,
    overstock: items.filter((i) => (i.reorderPoint || 0) > 0 && getTotalQuantity(i) > (i.reorderPoint || 0) * 2).length,
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Inventory</h2>
          <p className="text-sm text-gray-600 mt-1">{filteredItems.length} items</p>
        </div>
        <button
          onClick={() => {
            if (showForm && editingItemId) {
              handleCancelEdit();
            } else {
              setEditingItemId(null);
              setShowForm(!showForm);
            }
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
        >
          <FiPlus /> Add Item
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-semibold">Total Items</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
            </div>
            <FiTrendingUp className="w-12 h-12 text-gray-500 opacity-20" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-red-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-semibold">Low Stock</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.lowStock}</p>
            </div>
            <FiTrendingUp className="w-12 h-12 text-red-500 opacity-20" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-yellow-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 font-semibold">Overstock</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.overstock}</p>
            </div>
            <FiTrendingUp className="w-12 h-12 text-yellow-500 opacity-20" />
          </div>
        </div>
      </div>

      {/* Search & Create Form */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <input
          type="text"
          placeholder="Search inventory..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Scan / Movement */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Scan & Movement</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-2">SKU / Barcode / QR</label>
            <input
              type="text"
              value={scanCode}
              onChange={(e) => setScanCode(e.target.value)}
              placeholder="Scan or enter code"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={handleLookup}
              disabled={scanLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
            >
              {scanLoading ? 'Looking...' : 'Lookup'}
            </button>
            <button
              type="button"
              onClick={() => setIsScanning((prev) => !prev)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold"
            >
              {isScanning ? 'Stop Camera' : 'Start Camera'}
            </button>
          </div>
        </div>

        {scanError && (
          <div className="mb-3 text-sm text-red-600">{scanError}</div>
        )}

        {isScanning && (
          <div className="mb-4 rounded-lg border border-gray-200 p-3 bg-gray-50">
            <video ref={videoRef} className="w-full rounded" />
            <p className="mt-2 text-xs text-gray-500">Point your camera at a barcode or QR code.</p>
          </div>
        )}

        {scannedItem && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="font-semibold text-gray-900">{scannedItem.name}</div>
            <div className="text-sm text-gray-600">SKU: {scannedItem.sku}</div>
          </div>
        )}

        <form onSubmit={handleMovement} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Movement Type</label>
              <select
                value={movementType}
                onChange={(e) => setMovementType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="check-in">Check-In</option>
                <option value="check-out">Check-Out</option>
                <option value="transfer">Transfer</option>
                <option value="adjustment">Adjustment</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity</label>
              <input
                type="number"
                min={1}
                value={scanQuantity}
                onChange={(e) => setScanQuantity(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">From Location</label>
              <input
                type="text"
                value={fromLocationName}
                onChange={(e) => setFromLocationName(e.target.value)}
                placeholder="e.g., Warehouse A"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">To Location</label>
              <input
                type="text"
                value={toLocationName}
                onChange={(e) => setToLocationName(e.target.value)}
                placeholder="e.g., Jobsite 3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Log Movement'}
            </button>
          </div>
        </form>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-blue-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {editingItemId ? 'Edit Inventory Item' : 'Add Inventory Item'}
          </h3>
          <form onSubmit={handleSaveItem} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">SKU *</label>
                <input
                  type="text"
                  required
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="e.g., REBAR-001"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Item Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Steel Reinforcement Bar"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select category...</option>
                  <option value="Materials">Materials</option>
                  <option value="Tools">Tools</option>
                  <option value="Safety">Safety Equipment</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="asset">Asset</option>
                  <option value="consumable">Consumable</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Unit</label>
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="pieces">Pieces</option>
                  <option value="kg">kg</option>
                  <option value="meters">Meters</option>
                  <option value="liters">Liters</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Low Stock Threshold</label>
                <input
                  type="number"
                  value={formData.lowStockThreshold}
                  onChange={(e) => setFormData({ ...formData, lowStockThreshold: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Reorder Point</label>
                <input
                  type="number"
                  value={formData.reorderPoint}
                  onChange={(e) => setFormData({ ...formData, reorderPoint: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
              >
                {submitting ? 'Saving...' : editingItemId ? 'Save Changes' : 'Add Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inventory Grid */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading inventory...</div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-100">
          <FiBox className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Inventory Items</h3>
          <p className="text-gray-600">Add your first item to manage inventory</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const totalQuantity = getTotalQuantity(item);
            const status = getStockStatus(totalQuantity, item.lowStockThreshold || 0, item.reorderPoint || 0);
            return (
              <div key={item.id} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${status.color}`}>
                      {status.label}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>SKU:</span>
                      <span className="font-semibold text-gray-900">{item.sku}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Category:</span>
                      <span className="font-semibold text-gray-900">{item.category || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Current Stock:</span>
                      <span className="font-semibold text-gray-900">{totalQuantity} {item.unit || ''}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Thresholds:</span>
                      <span className="font-semibold text-gray-900">
                        {item.lowStockThreshold || 0} / {item.reorderPoint || 0}
                      </span>
                    </div>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                    <div
                      className={`h-2 rounded-full transition ${
                        totalQuantity <= (item.lowStockThreshold || 0)
                          ? 'bg-red-500'
                          : (item.reorderPoint || 0) > 0 && totalQuantity > (item.reorderPoint || 0) * 2
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                      style={{
                        width: `${Math.min((totalQuantity / Math.max(item.reorderPoint || 1, 1)) * 100, 100)}%`,
                      }}
                    />
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleEditItem(item)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <FiEdit2 className="w-4 h-4" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <FiTrash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
