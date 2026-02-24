import { useState, useEffect } from 'react';
import { FiAlertTriangle, FiCheck, FiBox, FiRefreshCw } from 'react-icons/fi';

export default function ConsumablesPage() {
  const [activeTab, setActiveTab] = useState<'alerts' | 'checkout' | 'inventory'>('alerts');
  
  // Alerts state
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  // Checkout state
  const [itemId, setItemId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [locationId, setLocationId] = useState('');
  const [jobsite, setJobsite] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState({ type: '', text: '' });
  const [items, setItems] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);

  // Inventory state
  const [inventoryData, setInventoryData] = useState<any[]>([]);
  const [loadingInventory, setLoadingInventory] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState('');

  // Fetch alerts
  const fetchAlerts = async () => {
    setLoadingAlerts(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/consumables/alerts', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setAlerts(data);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoadingAlerts(false);
    }
  };

  // Fetch inventory items and locations
  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch items
      const itemsRes = await fetch('http://localhost:3000/inventory/items', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (itemsRes.ok) {
        const data = await itemsRes.json();
        const consumables = data.filter((i: any) => i.type === 'consumable');
        setItems(consumables);
      }

      // Fetch locations
      const locsRes = await fetch('http://localhost:3000/inventory/locations', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (locsRes.ok) {
        const data = await locsRes.json();
        setLocations(data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  // Fetch inventory for location
  const fetchInventoryByLocation = async (locId: string) => {
    if (!locId) {
      setInventoryData([]);
      return;
    }

    setLoadingInventory(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:3000/consumables/location/${locId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.ok) {
        const data = await response.json();
        setInventoryData(data);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoadingInventory(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (activeTab === 'alerts') {
      fetchAlerts();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'inventory') {
      if (selectedLocation) {
        fetchInventoryByLocation(selectedLocation);
      }
    }
  }, [selectedLocation, activeTab]);

  // Handle checkout consumable
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemId || !quantity || !locationId) {
      setCheckoutMessage({ type: 'error', text: 'Please fill all required fields' });
      return;
    }

    setCheckoutLoading(true);
    setCheckoutMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/consumables/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          itemId,
          quantity: parseInt(quantity),
          locationId,
          jobsite: jobsite || undefined,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setCheckoutMessage({ type: 'success', text: data.message });
        setItemId('');
        setQuantity('');
        setLocationId('');
        setJobsite('');
        setTimeout(() => setCheckoutMessage({ type: '', text: '' }), 4000);
      } else {
        setCheckoutMessage({ type: 'error', text: data.message || 'Checkout failed' });
      }
    } catch (error) {
      setCheckoutMessage({ type: 'error', text: 'Error during checkout' });
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Handle acknowledge alert
  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/consumables/alerts/${alertId}/acknowledge`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        fetchAlerts();
      }
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('alerts')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${
            activeTab === 'alerts'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiAlertTriangle className="inline mr-2" /> Low Stock Alerts
        </button>
        <button
          onClick={() => setActiveTab('checkout')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${
            activeTab === 'checkout'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiBox className="inline mr-2" /> Checkout Consumable
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${
            activeTab === 'inventory'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiRefreshCw className="inline mr-2" /> Inventory by Location
        </button>
      </div>

      {/* ALERTS TAB */}
      {activeTab === 'alerts' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Low Stock Alerts</h3>
            <button
              onClick={fetchAlerts}
              disabled={loadingAlerts}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              <FiRefreshCw className={`inline mr-2 ${loadingAlerts ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {loadingAlerts ? (
            <div className="text-center text-gray-500 py-8">Loading alerts...</div>
          ) : alerts.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              No active alerts. All consumable inventory is healthy!
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border-2 border-yellow-300"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <FiAlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-gray-900">{alert.item.name}</p>
                      <p className="text-sm text-gray-600">
                        Current: <strong>{alert.currentQty}</strong> • Threshold: <strong>{alert.threshold}</strong> {alert.item.unit || 'units'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAcknowledgeAlert(alert.id)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
                    >
                      <FiCheck className="inline mr-1" /> Acknowledged
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CHECKOUT TAB */}
      {activeTab === 'checkout' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Checkout Consumables</h3>

          {checkoutMessage.text && (
            <div
              className={`p-4 rounded-lg mb-6 flex items-center gap-3 ${
                checkoutMessage.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {checkoutMessage.type === 'success' ? (
                <FiCheck className="w-5 h-5" />
              ) : (
                <FiAlertTriangle className="w-5 h-5" />
              )}
              {checkoutMessage.text}
            </div>
          )}

          <form onSubmit={handleCheckout} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Item Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Consumable Item <span className="text-red-600">*</span>
                </label>
                <select
                  value={itemId}
                  onChange={(e) => setItemId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Select consumable...</option>
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.unit || 'units'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Location <span className="text-red-600">*</span>
                </label>
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Select location...</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Quantity <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Number of units"
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Jobsite */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Jobsite / Work Area
                </label>
                <input
                  type="text"
                  value={jobsite}
                  onChange={(e) => setJobsite(e.target.value)}
                  placeholder="e.g., Building A, Floor 2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={checkoutLoading || !itemId || !quantity || !locationId}
              className="w-full px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold disabled:opacity-50"
            >
              {checkoutLoading ? 'Checking Out...' : 'Checkout Consumable'}
            </button>
          </form>
        </div>
      )}

      {/* INVENTORY TAB */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Inventory by Location</h3>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Select Location
            </label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Choose a location...</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          {selectedLocation && (
            <>
              {loadingInventory ? (
                <div className="text-center text-gray-500 py-8">Loading inventory...</div>
              ) : inventoryData.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  No consumables at this location
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b-2 border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Item</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Quantity</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Unit</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventoryData.map((inv) => (
                        <tr key={inv.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 font-semibold text-gray-900">
                            {inv.item.name}
                          </td>
                          <td className="py-3 px-4 text-gray-600">{inv.quantity}</td>
                          <td className="py-3 px-4 text-gray-600">{inv.item.unit || 'units'}</td>
                          <td className="py-3 px-4">
                            {inv.item.lowStockThreshold &&
                            inv.quantity <= inv.item.lowStockThreshold ? (
                              <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold">
                                Low Stock
                              </span>
                            ) : (
                              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                                In Stock
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
