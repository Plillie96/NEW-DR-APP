import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { FiPlus, FiTrash2, FiEdit2, FiBox, FiTrendingUp } from 'react-icons/fi';
export default function InventoryPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingItemId, setEditingItemId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [scanCode, setScanCode] = useState('');
    const [scanQuantity, setScanQuantity] = useState(1);
    const [movementType, setMovementType] = useState('check-in');
    const [fromLocationName, setFromLocationName] = useState('');
    const [toLocationName, setToLocationName] = useState('');
    const [scannedItem, setScannedItem] = useState(null);
    const [scanLoading, setScanLoading] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [scanError, setScanError] = useState('');
    const videoRef = useRef(null);
    const codeReaderRef = useRef(null);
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
        if (!isScanning || !videoRef.current)
            return;
        setScanError('');
        const reader = new BrowserMultiFormatReader();
        codeReaderRef.current = reader;
        const start = async () => {
            try {
                const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
                    if (result) {
                        setScanCode(result.getText());
                        setIsScanning(false);
                    }
                });
                return controls;
            }
            catch (err) {
                setScanError('Camera access failed. Check permissions.');
                setIsScanning(false);
            }
        };
        const controlsPromise = start();
        return () => {
            controlsPromise.then(controls => {
                if (controls)
                    controls.stop();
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
            if (!response.ok)
                throw new Error('Failed to load inventory');
            const data = await response.json();
            setItems(data);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error loading inventory');
        }
        finally {
            setLoading(false);
        }
    };
    const handleSaveItem = async (e) => {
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
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error saving item');
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleEditItem = (item) => {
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
    const handleDeleteItem = async (itemId) => {
        if (!confirm('Delete this inventory item?'))
            return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/inventory/items/${itemId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to delete item');
            setSuccess('Item deleted');
            fetchInventory();
        }
        catch (err) {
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
            if (!response.ok)
                throw new Error('Item not found');
            const data = await response.json();
            setScannedItem(data);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Lookup failed');
        }
        finally {
            setScanLoading(false);
        }
    };
    const handleMovement = async (e) => {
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
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Movement failed');
        }
        finally {
            setSubmitting(false);
        }
    };
    const getTotalQuantity = (item) => item.assignments?.reduce((sum, a) => sum + a.quantity, 0) || 0;
    const getStockStatus = (quantity, low, reorder) => {
        if (low && quantity <= low)
            return { color: 'bg-red-100 text-red-800', label: 'Low Stock' };
        if (reorder && quantity > reorder * 2)
            return { color: 'bg-yellow-100 text-yellow-800', label: 'Overstock' };
        return { color: 'bg-green-100 text-green-800', label: 'In Stock' };
    };
    const filteredItems = items.filter((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.category || '').toLowerCase().includes(searchTerm.toLowerCase()));
    const stats = {
        total: items.length,
        lowStock: items.filter((i) => getTotalQuantity(i) <= (i.lowStockThreshold || 0)).length,
        overstock: items.filter((i) => (i.reorderPoint || 0) > 0 && getTotalQuantity(i) > (i.reorderPoint || 0) * 2).length,
    };
    return (_jsxs("div", { className: "space-y-6", children: [error && (_jsx("div", { className: "bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg", children: error })), success && (_jsx("div", { className: "bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg", children: success })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Inventory" }), _jsxs("p", { className: "text-sm text-gray-600 mt-1", children: [filteredItems.length, " items"] })] }), _jsxs("button", { onClick: () => {
                            if (showForm && editingItemId) {
                                handleCancelEdit();
                            }
                            else {
                                setEditingItemId(null);
                                setShowForm(!showForm);
                            }
                        }, className: "flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiPlus, {}), " Add Item"] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsx("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Total Items" }), _jsx("p", { className: "text-3xl font-bold text-gray-900 mt-2", children: stats.total })] }), _jsx(FiTrendingUp, { className: "w-12 h-12 text-gray-500 opacity-20" })] }) }), _jsx("div", { className: "bg-white rounded-xl shadow-md p-6 border border-red-100", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-red-600 font-semibold", children: "Low Stock" }), _jsx("p", { className: "text-3xl font-bold text-red-600 mt-2", children: stats.lowStock })] }), _jsx(FiTrendingUp, { className: "w-12 h-12 text-red-500 opacity-20" })] }) }), _jsx("div", { className: "bg-white rounded-xl shadow-md p-6 border border-yellow-100", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-yellow-600 font-semibold", children: "Overstock" }), _jsx("p", { className: "text-3xl font-bold text-yellow-600 mt-2", children: stats.overstock })] }), _jsx(FiTrendingUp, { className: "w-12 h-12 text-yellow-500 opacity-20" })] }) })] }), _jsx("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: _jsx("input", { type: "text", placeholder: "Search inventory...", value: searchTerm, onChange: (e) => setSearchTerm(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" }) }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-4", children: "Scan & Movement" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 mb-4", children: [_jsxs("div", { className: "md:col-span-2", children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "SKU / Barcode / QR" }), _jsx("input", { type: "text", value: scanCode, onChange: (e) => setScanCode(e.target.value), placeholder: "Scan or enter code", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { className: "flex items-end gap-2", children: [_jsx("button", { type: "button", onClick: handleLookup, disabled: scanLoading, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50", children: scanLoading ? 'Looking...' : 'Lookup' }), _jsx("button", { type: "button", onClick: () => setIsScanning((prev) => !prev), className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold", children: isScanning ? 'Stop Camera' : 'Start Camera' })] })] }), scanError && (_jsx("div", { className: "mb-3 text-sm text-red-600", children: scanError })), isScanning && (_jsxs("div", { className: "mb-4 rounded-lg border border-gray-200 p-3 bg-gray-50", children: [_jsx("video", { ref: videoRef, className: "w-full rounded" }), _jsx("p", { className: "mt-2 text-xs text-gray-500", children: "Point your camera at a barcode or QR code." })] })), scannedItem && (_jsxs("div", { className: "mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg", children: [_jsx("div", { className: "font-semibold text-gray-900", children: scannedItem.name }), _jsxs("div", { className: "text-sm text-gray-600", children: ["SKU: ", scannedItem.sku] })] })), _jsxs("form", { onSubmit: handleMovement, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Movement Type" }), _jsxs("select", { value: movementType, onChange: (e) => setMovementType(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", children: [_jsx("option", { value: "check-in", children: "Check-In" }), _jsx("option", { value: "check-out", children: "Check-Out" }), _jsx("option", { value: "transfer", children: "Transfer" }), _jsx("option", { value: "adjustment", children: "Adjustment" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Quantity" }), _jsx("input", { type: "number", min: 1, value: scanQuantity, onChange: (e) => setScanQuantity(parseInt(e.target.value) || 1), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "From Location" }), _jsx("input", { type: "text", value: fromLocationName, onChange: (e) => setFromLocationName(e.target.value), placeholder: "e.g., Warehouse A", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "To Location" }), _jsx("input", { type: "text", value: toLocationName, onChange: (e) => setToLocationName(e.target.value), placeholder: "e.g., Jobsite 3", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] })] }), _jsx("div", { className: "flex justify-end", children: _jsx("button", { type: "submit", disabled: submitting, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50", children: submitting ? 'Saving...' : 'Log Movement' }) })] })] }), showForm && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-blue-200", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-4", children: editingItemId ? 'Edit Inventory Item' : 'Add Inventory Item' }), _jsxs("form", { onSubmit: handleSaveItem, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "SKU *" }), _jsx("input", { type: "text", required: true, value: formData.sku, onChange: (e) => setFormData({ ...formData, sku: e.target.value }), placeholder: "e.g., REBAR-001", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Item Name *" }), _jsx("input", { type: "text", required: true, value: formData.name, onChange: (e) => setFormData({ ...formData, name: e.target.value }), placeholder: "e.g., Steel Reinforcement Bar", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Category" }), _jsxs("select", { value: formData.category, onChange: (e) => setFormData({ ...formData, category: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", children: [_jsx("option", { value: "", children: "Select category..." }), _jsx("option", { value: "Materials", children: "Materials" }), _jsx("option", { value: "Tools", children: "Tools" }), _jsx("option", { value: "Safety", children: "Safety Equipment" }), _jsx("option", { value: "Other", children: "Other" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Type" }), _jsxs("select", { value: formData.type, onChange: (e) => setFormData({ ...formData, type: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", children: [_jsx("option", { value: "asset", children: "Asset" }), _jsx("option", { value: "consumable", children: "Consumable" })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Unit" }), _jsxs("select", { value: formData.unit, onChange: (e) => setFormData({ ...formData, unit: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", children: [_jsx("option", { value: "pieces", children: "Pieces" }), _jsx("option", { value: "kg", children: "kg" }), _jsx("option", { value: "meters", children: "Meters" }), _jsx("option", { value: "liters", children: "Liters" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Low Stock Threshold" }), _jsx("input", { type: "number", value: formData.lowStockThreshold, onChange: (e) => setFormData({ ...formData, lowStockThreshold: parseInt(e.target.value) || 0 }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Reorder Point" }), _jsx("input", { type: "number", value: formData.reorderPoint, onChange: (e) => setFormData({ ...formData, reorderPoint: parseInt(e.target.value) || 0 }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] })] }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx("button", { type: "button", onClick: handleCancelEdit, className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold", children: "Cancel" }), _jsx("button", { type: "submit", disabled: submitting, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50", children: submitting ? 'Saving...' : editingItemId ? 'Save Changes' : 'Add Item' })] })] })] })), loading ? (_jsx("div", { className: "text-center py-12 text-gray-500", children: "Loading inventory..." })) : filteredItems.length === 0 ? (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-12 text-center border border-gray-100", children: [_jsx(FiBox, { className: "w-16 h-16 text-gray-400 mx-auto mb-4" }), _jsx("h3", { className: "text-xl font-bold text-gray-900 mb-2", children: "No Inventory Items" }), _jsx("p", { className: "text-gray-600", children: "Add your first item to manage inventory" })] })) : (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: filteredItems.map((item) => {
                    const totalQuantity = getTotalQuantity(item);
                    const status = getStockStatus(totalQuantity, item.lowStockThreshold || 0, item.reorderPoint || 0);
                    return (_jsx("div", { className: "bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition", children: _jsxs("div", { className: "p-6", children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900", children: item.name }), _jsx("span", { className: `text-xs font-semibold px-2 py-1 rounded-full ${status.color}`, children: status.label })] }), _jsxs("div", { className: "space-y-2 mb-4 text-sm text-gray-600", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "SKU:" }), _jsx("span", { className: "font-semibold text-gray-900", children: item.sku })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Category:" }), _jsx("span", { className: "font-semibold text-gray-900", children: item.category || '—' })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Current Stock:" }), _jsxs("span", { className: "font-semibold text-gray-900", children: [totalQuantity, " ", item.unit || ''] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Thresholds:" }), _jsxs("span", { className: "font-semibold text-gray-900", children: [item.lowStockThreshold || 0, " / ", item.reorderPoint || 0] })] })] }), _jsx("div", { className: "w-full bg-gray-200 rounded-full h-2 mb-4", children: _jsx("div", { className: `h-2 rounded-full transition ${totalQuantity <= (item.lowStockThreshold || 0)
                                            ? 'bg-red-500'
                                            : (item.reorderPoint || 0) > 0 && totalQuantity > (item.reorderPoint || 0) * 2
                                                ? 'bg-yellow-500'
                                                : 'bg-green-500'}`, style: {
                                            width: `${Math.min((totalQuantity / Math.max(item.reorderPoint || 1, 1)) * 100, 100)}%`,
                                        } }) }), _jsxs("div", { className: "flex gap-2 pt-4 border-t border-gray-100", children: [_jsxs("button", { onClick: () => handleEditItem(item), className: "flex-1 flex items-center justify-center gap-2 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition", children: [_jsx(FiEdit2, { className: "w-4 h-4" }), " Edit"] }), _jsxs("button", { onClick: () => handleDeleteItem(item.id), className: "flex-1 flex items-center justify-center gap-2 py-2 text-red-600 hover:bg-red-50 rounded-lg transition", children: [_jsx(FiTrash2, { className: "w-4 h-4" }), " Delete"] })] })] }) }, item.id));
                }) }))] }));
}
