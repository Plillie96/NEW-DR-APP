import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiEdit2, FiTruck, FiAlertCircle, FiCheck } from 'react-icons/fi';
export default function EquipmentPage() {
    const [equipment, setEquipment] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingEquipmentId, setEditingEquipmentId] = useState(null);
    const [filterStatus, setFilterStatus] = useState('all');
    const [formData, setFormData] = useState({
        name: '',
        type: '',
        status: 'operational',
        model: '',
        serialNumber: '',
    });
    useEffect(() => {
        fetchEquipment();
    }, []);
    const fetchEquipment = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/equipment', {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to load equipment');
            const data = await response.json();
            setEquipment(data);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error loading equipment');
        }
        finally {
            setLoading(false);
        }
    };
    const handleSaveEquipment = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.type) {
            setError('Name and type are required');
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const url = editingEquipmentId
                ? `http://localhost:3000/equipment/${editingEquipmentId}`
                : 'http://localhost:3000/equipment';
            const response = await fetch(url, {
                method: editingEquipmentId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to create equipment');
            }
            setSuccess(editingEquipmentId ? 'Equipment updated successfully!' : 'Equipment added successfully!');
            setFormData({
                name: '',
                type: '',
                status: 'operational',
                model: '',
                serialNumber: '',
            });
            setEditingEquipmentId(null);
            setShowForm(false);
            fetchEquipment();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error saving equipment');
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleEditEquipment = (item) => {
        setEditingEquipmentId(item.id);
        setFormData({
            name: item.name,
            type: item.type,
            status: item.status,
            model: item.model || '',
            serialNumber: item.serialNumber || '',
        });
        setShowForm(true);
    };
    const handleCancelEdit = () => {
        setEditingEquipmentId(null);
        setFormData({
            name: '',
            type: '',
            status: 'operational',
            model: '',
            serialNumber: '',
        });
        setShowForm(false);
    };
    const handleDeleteEquipment = async (equipmentId) => {
        if (!confirm('Delete this equipment?'))
            return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/equipment/${equipmentId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to delete equipment');
            setSuccess('Equipment deleted');
            fetchEquipment();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error deleting equipment');
        }
    };
    const getStatusIcon = (status) => {
        switch (status) {
            case 'operational':
                return { icon: FiCheck, color: 'text-green-600', bg: 'bg-green-100', label: 'Operational' };
            case 'maintenance':
                return { icon: FiAlertCircle, color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Maintenance' };
            case 'retired':
                return { icon: FiTruck, color: 'text-gray-600', bg: 'bg-gray-100', label: 'Retired' };
            default:
                return { icon: FiAlertCircle, color: 'text-red-600', bg: 'bg-red-100', label: 'Inactive' };
        }
    };
    const filteredEquipment = filterStatus === 'all' ? equipment : equipment.filter((e) => e.status === filterStatus);
    const stats = {
        total: equipment.length,
        operational: equipment.filter((e) => e.status === 'operational').length,
        maintenance: equipment.filter((e) => e.status === 'maintenance').length,
        retired: equipment.filter((e) => e.status === 'retired').length,
    };
    return (_jsxs("div", { className: "space-y-6", children: [error && (_jsx("div", { className: "bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg", children: error })), success && (_jsx("div", { className: "bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg", children: success })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Equipment" }), _jsxs("p", { className: "text-sm text-gray-600 mt-1", children: [filteredEquipment.length, " equipment"] })] }), _jsxs("button", { onClick: () => {
                            if (showForm && editingEquipmentId) {
                                handleCancelEdit();
                            }
                            else {
                                setEditingEquipmentId(null);
                                setShowForm(!showForm);
                            }
                        }, className: "flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiPlus, {}), " Add Equipment"] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4", children: [_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Total Equipment" }), _jsx("p", { className: "text-3xl font-bold text-gray-900 mt-2", children: stats.total })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-green-100", children: [_jsx("p", { className: "text-sm text-green-600 font-semibold", children: "Operational" }), _jsx("p", { className: "text-3xl font-bold text-green-600 mt-2", children: stats.operational })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Retired" }), _jsx("p", { className: "text-3xl font-bold text-gray-600 mt-2", children: stats.retired })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-yellow-100", children: [_jsx("p", { className: "text-sm text-yellow-600 font-semibold", children: "Maintenance" }), _jsx("p", { className: "text-3xl font-bold text-yellow-600 mt-2", children: stats.maintenance })] })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Filter by Status" }), _jsxs("select", { value: filterStatus, onChange: (e) => setFilterStatus(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", children: [_jsx("option", { value: "all", children: "All Equipment" }), _jsx("option", { value: "operational", children: "Operational" }), _jsx("option", { value: "maintenance", children: "Maintenance" }), _jsx("option", { value: "retired", children: "Retired" })] })] }), showForm && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-blue-200", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-4", children: editingEquipmentId ? 'Edit Equipment' : 'Add Equipment' }), _jsxs("form", { onSubmit: handleSaveEquipment, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Equipment Name *" }), _jsx("input", { type: "text", required: true, value: formData.name, onChange: (e) => setFormData({ ...formData, name: e.target.value }), placeholder: "e.g., Excavator#1", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Equipment Type *" }), _jsxs("select", { required: true, value: formData.type, onChange: (e) => setFormData({ ...formData, type: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", children: [_jsx("option", { value: "", children: "Select type..." }), _jsx("option", { value: "Heavy Machinery", children: "Heavy Machinery" }), _jsx("option", { value: "Vehicle", children: "Vehicle" }), _jsx("option", { value: "Tool", children: "Tool" }), _jsx("option", { value: "Power Equipment", children: "Power Equipment" }), _jsx("option", { value: "Other", children: "Other" })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Status" }), _jsxs("select", { value: formData.status, onChange: (e) => setFormData({ ...formData, status: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", children: [_jsx("option", { value: "operational", children: "Operational" }), _jsx("option", { value: "maintenance", children: "Maintenance" }), _jsx("option", { value: "retired", children: "Retired" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Model" }), _jsx("input", { type: "text", value: formData.model, onChange: (e) => setFormData({ ...formData, model: e.target.value }), placeholder: "e.g., CAT 320D", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Serial Number" }), _jsx("input", { type: "text", value: formData.serialNumber, onChange: (e) => setFormData({ ...formData, serialNumber: e.target.value }), placeholder: "e.g., SN-123456", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsx("div", {})] }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx("button", { type: "button", onClick: handleCancelEdit, className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold", children: "Cancel" }), _jsx("button", { type: "submit", disabled: submitting, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50", children: submitting ? 'Saving...' : editingEquipmentId ? 'Save Changes' : 'Add Equipment' })] })] })] })), loading ? (_jsx("div", { className: "text-center py-12 text-gray-500", children: "Loading equipment..." })) : filteredEquipment.length === 0 ? (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-12 text-center border border-gray-100", children: [_jsx(FiTruck, { className: "w-16 h-16 text-gray-400 mx-auto mb-4" }), _jsx("h3", { className: "text-xl font-bold text-gray-900 mb-2", children: "No Equipment" }), _jsx("p", { className: "text-gray-600", children: "Add equipment to track your assets" })] })) : (_jsx("div", { className: "space-y-4", children: filteredEquipment.map((item) => {
                    const statusInfo = getStatusIcon(item.status);
                    const StatusIcon = statusInfo.icon;
                    return (_jsx("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex items-start gap-4 flex-1", children: [_jsx("div", { className: `p-3 rounded-lg ${statusInfo.bg}`, children: _jsx(StatusIcon, { className: `w-6 h-6 ${statusInfo.color}` }) }), _jsxs("div", { className: "flex-1", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900", children: item.name }), _jsxs("div", { className: "space-y-1 mt-2 text-sm text-gray-600", children: [_jsxs("p", { children: ["Type: ", _jsx("span", { className: "font-semibold text-gray-900", children: item.type })] }), item.model && _jsxs("p", { children: ["Model: ", _jsx("span", { className: "font-semibold text-gray-900", children: item.model })] }), item.serialNumber && _jsxs("p", { children: ["Serial: ", _jsx("span", { className: "font-semibold text-gray-900", children: item.serialNumber })] })] }), _jsx("div", { className: "mt-3", children: _jsx("span", { className: `text-xs font-semibold px-3 py-1 rounded-full ${statusInfo.bg}`, children: statusInfo.label }) })] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => handleEditEquipment(item), className: "p-2 text-gray-600 hover:bg-blue-50 rounded-lg transition", children: _jsx(FiEdit2, { className: "w-4 h-4" }) }), _jsx("button", { onClick: () => handleDeleteEquipment(item.id), className: "p-2 text-red-600 hover:bg-red-50 rounded-lg transition", children: _jsx(FiTrash2, { className: "w-4 h-4" }) })] })] }) }, item.id));
                }) }))] }));
}
