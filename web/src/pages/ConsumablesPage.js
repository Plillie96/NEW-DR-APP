import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { FiAlertTriangle, FiCheck, FiBox, FiRefreshCw } from 'react-icons/fi';
export default function ConsumablesPage() {
    const [activeTab, setActiveTab] = useState('alerts');
    // Alerts state
    const [alerts, setAlerts] = useState([]);
    const [loadingAlerts, setLoadingAlerts] = useState(false);
    // Checkout state
    const [itemId, setItemId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [locationId, setLocationId] = useState('');
    const [jobsite, setJobsite] = useState('');
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [checkoutMessage, setCheckoutMessage] = useState({ type: '', text: '' });
    const [items, setItems] = useState([]);
    const [locations, setLocations] = useState([]);
    // Inventory state
    const [inventoryData, setInventoryData] = useState([]);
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
        }
        catch (error) {
            console.error('Error fetching alerts:', error);
        }
        finally {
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
                const consumables = data.filter((i) => i.type === 'consumable');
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
        }
        catch (error) {
            console.error('Error fetching data:', error);
        }
    };
    // Fetch inventory for location
    const fetchInventoryByLocation = async (locId) => {
        if (!locId) {
            setInventoryData([]);
            return;
        }
        setLoadingInventory(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/consumables/location/${locId}`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (response.ok) {
                const data = await response.json();
                setInventoryData(data);
            }
        }
        catch (error) {
            console.error('Error fetching inventory:', error);
        }
        finally {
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
    const handleCheckout = async (e) => {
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
            }
            else {
                setCheckoutMessage({ type: 'error', text: data.message || 'Checkout failed' });
            }
        }
        catch (error) {
            setCheckoutMessage({ type: 'error', text: 'Error during checkout' });
        }
        finally {
            setCheckoutLoading(false);
        }
    };
    // Handle acknowledge alert
    const handleAcknowledgeAlert = async (alertId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/consumables/alerts/${alertId}/acknowledge`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (response.ok) {
                fetchAlerts();
            }
        }
        catch (error) {
            console.error('Error acknowledging alert:', error);
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex gap-2 border-b border-gray-200", children: [_jsxs("button", { onClick: () => setActiveTab('alerts'), className: `px-6 py-3 font-semibold border-b-2 transition ${activeTab === 'alerts'
                            ? 'border-orange-600 text-orange-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: [_jsx(FiAlertTriangle, { className: "inline mr-2" }), " Low Stock Alerts"] }), _jsxs("button", { onClick: () => setActiveTab('checkout'), className: `px-6 py-3 font-semibold border-b-2 transition ${activeTab === 'checkout'
                            ? 'border-orange-600 text-orange-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: [_jsx(FiBox, { className: "inline mr-2" }), " Checkout Consumable"] }), _jsxs("button", { onClick: () => setActiveTab('inventory'), className: `px-6 py-3 font-semibold border-b-2 transition ${activeTab === 'inventory'
                            ? 'border-orange-600 text-orange-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: [_jsx(FiRefreshCw, { className: "inline mr-2" }), " Inventory by Location"] })] }), activeTab === 'alerts' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900", children: "Low Stock Alerts" }), _jsxs("button", { onClick: fetchAlerts, disabled: loadingAlerts, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiRefreshCw, { className: `inline mr-2 ${loadingAlerts ? 'animate-spin' : ''}` }), "Refresh"] })] }), loadingAlerts ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "Loading alerts..." })) : alerts.length === 0 ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "No active alerts. All consumable inventory is healthy!" })) : (_jsx("div", { className: "space-y-3", children: alerts.map((alert) => (_jsxs("div", { className: "flex items-center justify-between p-4 bg-yellow-50 rounded-lg border-2 border-yellow-300", children: [_jsxs("div", { className: "flex items-center gap-3 flex-1", children: [_jsx(FiAlertTriangle, { className: "w-6 h-6 text-yellow-600 flex-shrink-0" }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-gray-900", children: alert.item.name }), _jsxs("p", { className: "text-sm text-gray-600", children: ["Current: ", _jsx("strong", { children: alert.currentQty }), " \u2022 Threshold: ", _jsx("strong", { children: alert.threshold }), " ", alert.item.unit || 'units'] })] })] }), _jsx("div", { className: "flex gap-2", children: _jsxs("button", { onClick: () => handleAcknowledgeAlert(alert.id), className: "px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold", children: [_jsx(FiCheck, { className: "inline mr-1" }), " Acknowledged"] }) })] }, alert.id))) }))] })), activeTab === 'checkout' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-6", children: "Checkout Consumables" }), checkoutMessage.text && (_jsxs("div", { className: `p-4 rounded-lg mb-6 flex items-center gap-3 ${checkoutMessage.type === 'success'
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'}`, children: [checkoutMessage.type === 'success' ? (_jsx(FiCheck, { className: "w-5 h-5" })) : (_jsx(FiAlertTriangle, { className: "w-5 h-5" })), checkoutMessage.text] })), _jsxs("form", { onSubmit: handleCheckout, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: ["Consumable Item ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsxs("select", { value: itemId, onChange: (e) => setItemId(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", children: [_jsx("option", { value: "", children: "Select consumable..." }), items.map((item) => (_jsxs("option", { value: item.id, children: [item.name, " (", item.unit || 'units', ")"] }, item.id)))] })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: ["Location ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsxs("select", { value: locationId, onChange: (e) => setLocationId(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", children: [_jsx("option", { value: "", children: "Select location..." }), locations.map((loc) => (_jsx("option", { value: loc.id, children: loc.name }, loc.id)))] })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: ["Quantity ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsx("input", { type: "number", value: quantity, onChange: (e) => setQuantity(e.target.value), placeholder: "Number of units", min: "1", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Jobsite / Work Area" }), _jsx("input", { type: "text", value: jobsite, onChange: (e) => setJobsite(e.target.value), placeholder: "e.g., Building A, Floor 2", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] })] }), _jsx("button", { type: "submit", disabled: checkoutLoading || !itemId || !quantity || !locationId, className: "w-full px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold disabled:opacity-50", children: checkoutLoading ? 'Checking Out...' : 'Checkout Consumable' })] })] })), activeTab === 'inventory' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-6", children: "Inventory by Location" }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Select Location" }), _jsxs("select", { value: selectedLocation, onChange: (e) => setSelectedLocation(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", children: [_jsx("option", { value: "", children: "Choose a location..." }), locations.map((loc) => (_jsx("option", { value: loc.id, children: loc.name }, loc.id)))] })] }), selectedLocation && (_jsx(_Fragment, { children: loadingInventory ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "Loading inventory..." })) : inventoryData.length === 0 ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "No consumables at this location" })) : (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-sm", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b-2 border-gray-200", children: [_jsx("th", { className: "text-left py-3 px-4 font-semibold text-gray-700", children: "Item" }), _jsx("th", { className: "text-left py-3 px-4 font-semibold text-gray-700", children: "Quantity" }), _jsx("th", { className: "text-left py-3 px-4 font-semibold text-gray-700", children: "Unit" }), _jsx("th", { className: "text-left py-3 px-4 font-semibold text-gray-700", children: "Status" })] }) }), _jsx("tbody", { children: inventoryData.map((inv) => (_jsxs("tr", { className: "border-b border-gray-100 hover:bg-gray-50", children: [_jsx("td", { className: "py-3 px-4 font-semibold text-gray-900", children: inv.item.name }), _jsx("td", { className: "py-3 px-4 text-gray-600", children: inv.quantity }), _jsx("td", { className: "py-3 px-4 text-gray-600", children: inv.item.unit || 'units' }), _jsx("td", { className: "py-3 px-4", children: inv.item.lowStockThreshold &&
                                                        inv.quantity <= inv.item.lowStockThreshold ? (_jsx("span", { className: "bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold", children: "Low Stock" })) : (_jsx("span", { className: "bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold", children: "In Stock" })) })] }, inv.id))) })] }) })) }))] }))] }));
}
