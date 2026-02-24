import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiAlertTriangle, FiCheckCircle, FiClock, FiEdit2 } from 'react-icons/fi';
export default function SafetyPage() {
    const [observations, setObservations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingObservationId, setEditingObservationId] = useState(null);
    const [filterSeverity, setFilterSeverity] = useState('all');
    const [formData, setFormData] = useState({
        type: '',
        description: '',
        severity: 'Medium',
    });
    useEffect(() => {
        fetchObservations();
    }, []);
    const fetchObservations = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/safety/observations', {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to load safety observations');
            const data = await response.json();
            setObservations(data);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error loading observations');
        }
        finally {
            setLoading(false);
        }
    };
    const handleSaveObservation = async (e) => {
        e.preventDefault();
        if (!formData.type || !formData.description) {
            setError('Type and description are required');
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const url = editingObservationId
                ? `http://localhost:3000/safety/observations/${editingObservationId}`
                : 'http://localhost:3000/safety/observations';
            const response = await fetch(url, {
                method: editingObservationId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to create observation');
            }
            setSuccess(editingObservationId ? 'Observation updated!' : 'Safety observation logged!');
            setFormData({
                type: '',
                description: '',
                severity: 'Medium',
            });
            setEditingObservationId(null);
            setShowForm(false);
            fetchObservations();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error saving observation');
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleEditObservation = (observation) => {
        const noteParts = (observation.notes || '').split(':');
        const type = (noteParts[0] || '').trim();
        const description = noteParts.slice(1).join(':').trim();
        setEditingObservationId(observation.id);
        setFormData({
            type: type || 'Observation',
            description,
            severity: observation.severity ? observation.severity[0].toUpperCase() + observation.severity.slice(1) : 'Medium',
        });
        setShowForm(true);
    };
    const handleCancelEdit = () => {
        setEditingObservationId(null);
        setFormData({ type: '', description: '', severity: 'Medium' });
        setShowForm(false);
    };
    const handleDeleteObservation = async (observationId) => {
        if (!confirm('Delete this observation?'))
            return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/safety/observations/${observationId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to delete observation');
            setSuccess('Observation deleted');
            fetchObservations();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error deleting observation');
        }
    };
    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'Critical':
                return { bg: 'bg-red-100', text: 'text-red-800', icon: 'text-red-600' };
            case 'High':
                return { bg: 'bg-orange-100', text: 'text-orange-800', icon: 'text-orange-600' };
            case 'Medium':
                return { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: 'text-yellow-600' };
            default:
                return { bg: 'bg-blue-100', text: 'text-blue-800', icon: 'text-blue-600' };
        }
    };
    const filteredObservations = filterSeverity === 'all'
        ? observations
        : observations.filter((o) => (o.severity || '').toLowerCase() === filterSeverity.toLowerCase());
    const stats = {
        critical: observations.filter((o) => (o.severity || '').toLowerCase() === 'critical').length,
        high: observations.filter((o) => (o.severity || '').toLowerCase() === 'high').length,
        open: observations.length,
    };
    return (_jsxs("div", { className: "space-y-6", children: [error && (_jsx("div", { className: "bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg", children: error })), success && (_jsx("div", { className: "bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg", children: success })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Safety Management" }), _jsx("p", { className: "text-sm text-gray-600 mt-1", children: "Track safety observations and incidents" })] }), _jsxs("button", { onClick: () => {
                            if (showForm && editingObservationId) {
                                handleCancelEdit();
                            }
                            else {
                                setEditingObservationId(null);
                                setShowForm(!showForm);
                            }
                        }, className: "flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition font-semibold", children: [_jsx(FiPlus, {}), " Report Observation"] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsx("div", { className: "bg-red-50 rounded-xl shadow-md p-6 border border-red-100", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-red-600 font-semibold", children: "Critical" }), _jsx("p", { className: "text-3xl font-bold text-red-600 mt-2", children: stats.critical })] }), _jsx(FiAlertTriangle, { className: "w-12 h-12 text-red-600 opacity-20" })] }) }), _jsx("div", { className: "bg-orange-50 rounded-xl shadow-md p-6 border border-orange-100", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-orange-600 font-semibold", children: "High Priority" }), _jsx("p", { className: "text-3xl font-bold text-orange-600 mt-2", children: stats.high })] }), _jsx(FiAlertTriangle, { className: "w-12 h-12 text-orange-600 opacity-20" })] }) }), _jsx("div", { className: "bg-yellow-50 rounded-xl shadow-md p-6 border border-yellow-100", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm text-yellow-600 font-semibold", children: "Open Issues" }), _jsx("p", { className: "text-3xl font-bold text-yellow-600 mt-2", children: stats.open })] }), _jsx(FiClock, { className: "w-12 h-12 text-yellow-600 opacity-20" })] }) })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Filter by Severity" }), _jsxs("select", { value: filterSeverity, onChange: (e) => setFilterSeverity(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500", children: [_jsx("option", { value: "all", children: "All Observations" }), _jsx("option", { value: "Critical", children: "Critical" }), _jsx("option", { value: "High", children: "High" }), _jsx("option", { value: "Medium", children: "Medium" }), _jsx("option", { value: "Low", children: "Low" })] })] }), showForm && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-red-200", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-4", children: editingObservationId ? 'Edit Observation' : 'Report Safety Observation' }), _jsxs("form", { onSubmit: handleSaveObservation, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Observation Type *" }), _jsxs("select", { required: true, value: formData.type, onChange: (e) => setFormData({ ...formData, type: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500", children: [_jsx("option", { value: "", children: "Select type..." }), _jsx("option", { value: "Hazard", children: "Hazard" }), _jsx("option", { value: "Near Miss", children: "Near Miss" }), _jsx("option", { value: "Unsafe Behavior", children: "Unsafe Behavior" }), _jsx("option", { value: "Injury", children: "Injury" }), _jsx("option", { value: "Other", children: "Other" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Description *" }), _jsx("textarea", { required: true, value: formData.description, onChange: (e) => setFormData({ ...formData, description: e.target.value }), placeholder: "Describe the observation in detail...", rows: 4, className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Severity" }), _jsxs("select", { value: formData.severity, onChange: (e) => setFormData({ ...formData, severity: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500", children: [_jsx("option", { value: "Low", children: "Low" }), _jsx("option", { value: "Medium", children: "Medium" }), _jsx("option", { value: "High", children: "High" }), _jsx("option", { value: "Critical", children: "Critical" })] })] }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx("button", { type: "button", onClick: handleCancelEdit, className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold", children: "Cancel" }), _jsx("button", { type: "submit", disabled: submitting, className: "px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold disabled:opacity-50", children: submitting ? 'Saving...' : editingObservationId ? 'Save Changes' : 'Report' })] })] })] })), loading ? (_jsx("div", { className: "text-center py-12 text-gray-500", children: "Loading observations..." })) : filteredObservations.length === 0 ? (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-12 text-center border border-gray-100", children: [_jsx(FiCheckCircle, { className: "w-16 h-16 text-green-500 mx-auto mb-4" }), _jsx("h3", { className: "text-xl font-bold text-gray-900 mb-2", children: "No Safety Issues" }), _jsx("p", { className: "text-gray-600", children: "Great job! Keep up the safe practices" })] })) : (_jsx("div", { className: "space-y-4", children: filteredObservations.map((observation) => {
                    const severity = getSeverityColor(observation.severity || 'Medium');
                    const noteParts = (observation.notes || '').split(':');
                    const title = (noteParts[0] || 'Observation').trim();
                    const description = noteParts.slice(1).join(':').trim() || observation.notes || 'No details provided';
                    return (_jsx("div", { className: "rounded-xl shadow-md p-6 border border-gray-100 bg-white", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex items-start gap-4 flex-1", children: [_jsx("div", { className: `p-3 rounded-lg ${severity.bg}`, children: _jsx(FiAlertTriangle, { className: `w-6 h-6 ${severity.icon}` }) }), _jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900", children: title }), _jsx("span", { className: `text-xs font-semibold px-3 py-1 rounded-full ${severity.bg} ${severity.text}`, children: observation.severity || 'Medium' })] }), _jsx("p", { className: "text-gray-600 mt-2", children: description }), _jsxs("p", { className: "text-xs text-gray-500 mt-3", children: [new Date(observation.createdAt).toLocaleDateString(), " at ", new Date(observation.createdAt).toLocaleTimeString()] })] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => handleEditObservation(observation), className: "p-2 text-gray-600 hover:bg-blue-50 rounded-lg transition", children: _jsx(FiEdit2, { className: "w-4 h-4" }) }), _jsx("button", { onClick: () => handleDeleteObservation(observation.id), className: "p-2 text-red-600 hover:bg-red-50 rounded-lg transition", children: _jsx(FiTrash2, { className: "w-4 h-4" }) })] })] }) }, observation.id));
                }) }))] }));
}
