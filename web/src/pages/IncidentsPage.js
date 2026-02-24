import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';
const IncidentsPage = () => {
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedIncident, setSelectedIncident] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [filter, setFilter] = useState('all');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        severity: 'major',
        type: 'incident',
        date: new Date().toISOString().split('T')[0],
        location: '',
        projectId: '',
    });
    // Fetch incidents
    useEffect(() => {
        fetchIncidents();
    }, [filter]);
    const fetchIncidents = async () => {
        try {
            setLoading(true);
            const statusFilter = filter !== 'all' ? `&status=${filter}` : '';
            const response = await fetch(`/api/incidents?limit=50${statusFilter}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });
            const data = await response.json();
            setIncidents(data);
        }
        catch (error) {
            console.error('Error fetching incidents:', error);
        }
        finally {
            setLoading(false);
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('/api/incidents', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify(formData),
            });
            if (response.ok) {
                setFormData({
                    title: '',
                    description: '',
                    severity: 'major',
                    type: 'incident',
                    date: new Date().toISOString().split('T')[0],
                    location: '',
                    projectId: '',
                });
                setShowForm(false);
                fetchIncidents();
            }
        }
        catch (error) {
            console.error('Error creating incident:', error);
        }
    };
    const handleCloseIncident = async (id) => {
        try {
            const response = await fetch(`/api/incidents/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({ status: 'closed' }),
            });
            if (response.ok) {
                fetchIncidents();
                setSelectedIncident(null);
            }
        }
        catch (error) {
            console.error('Error closing incident:', error);
        }
    };
    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'critical':
                return 'bg-red-100 text-red-800';
            case 'major':
                return 'bg-orange-100 text-orange-800';
            case 'minor':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };
    const getStatusIcon = (status) => {
        switch (status) {
            case 'resolved':
                return _jsx(CheckCircle, { className: "w-5 h-5 text-green-600" });
            case 'investigating':
                return _jsx(Clock, { className: "w-5 h-5 text-blue-600" });
            case 'closed':
                return _jsx(CheckCircle, { className: "w-5 h-5 text-gray-600" });
            default:
                return _jsx(AlertTriangle, { className: "w-5 h-5 text-red-600" });
        }
    };
    if (loading && incidents.length === 0) {
        return _jsx("div", { className: "p-6", children: "Loading incidents..." });
    }
    return (_jsxs("div", { className: "space-y-6 p-6 bg-gray-50 min-h-screen", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-gray-900", children: "Safety Incidents" }), _jsx("p", { className: "text-gray-600 mt-1", children: "Track and manage incident reports and corrective actions" })] }), _jsx("button", { onClick: () => setShowForm(!showForm), className: "bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded", children: "+ Report Incident" })] }), showForm && (_jsxs("div", { className: "bg-white shadow rounded-lg p-6", children: [_jsx("h2", { className: "text-xl font-bold mb-4", children: "Report New Incident" }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsx("input", { type: "text", placeholder: "Incident Title", value: formData.title, onChange: (e) => setFormData({ ...formData, title: e.target.value }), className: "col-span-2 px-4 py-2 border border-gray-300 rounded-lg", required: true }), _jsx("textarea", { placeholder: "Description", value: formData.description, onChange: (e) => setFormData({ ...formData, description: e.target.value }), className: "col-span-2 px-4 py-2 border border-gray-300 rounded-lg h-24", required: true }), _jsxs("select", { value: formData.severity, onChange: (e) => setFormData({ ...formData, severity: e.target.value }), className: "px-4 py-2 border border-gray-300 rounded-lg", children: [_jsx("option", { value: "minor", children: "Minor" }), _jsx("option", { value: "major", children: "Major" }), _jsx("option", { value: "critical", children: "Critical" })] }), _jsxs("select", { value: formData.type, onChange: (e) => setFormData({ ...formData, type: e.target.value }), className: "px-4 py-2 border border-gray-300 rounded-lg", children: [_jsx("option", { value: "incident", children: "Incident" }), _jsx("option", { value: "near-miss", children: "Near-Miss" }), _jsx("option", { value: "injury", children: "Injury" }), _jsx("option", { value: "equipment-damage", children: "Equipment Damage" })] }), _jsx("input", { type: "date", value: formData.date, onChange: (e) => setFormData({ ...formData, date: e.target.value }), className: "px-4 py-2 border border-gray-300 rounded-lg", required: true }), _jsx("input", { type: "text", placeholder: "Location", value: formData.location, onChange: (e) => setFormData({ ...formData, location: e.target.value }), className: "px-4 py-2 border border-gray-300 rounded-lg" })] }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { type: "button", onClick: () => setShowForm(false), className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100", children: "Cancel" }), _jsx("button", { type: "submit", className: "px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700", children: "Report Incident" })] })] })] })), _jsx("div", { className: "flex gap-2 border-b", children: ['all', 'open', 'investigating', 'resolved', 'closed'].map((status) => (_jsx("button", { onClick: () => setFilter(status), className: `px-4 py-2 font-semibold border-b-2 ${filter === status
                        ? 'border-red-600 text-red-600'
                        : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: status.charAt(0).toUpperCase() + status.slice(1) }, status))) }), _jsx("div", { className: "space-y-4", children: incidents.map((incident) => (_jsx("div", { onClick: () => setSelectedIncident(incident), className: "bg-white shadow rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "flex items-center gap-3 mb-2", children: [getStatusIcon(incident.status), _jsx("h3", { className: "text-lg font-bold text-gray-900", children: incident.title }), _jsx("span", { className: `px-3 py-1 rounded-full text-sm font-semibold ${getSeverityColor(incident.severity)}`, children: incident.severity.toUpperCase() })] }), _jsx("p", { className: "text-gray-600", children: incident.description }), _jsxs("div", { className: "mt-3 flex gap-4 text-sm text-gray-500", children: [_jsxs("span", { children: ["\uD83D\uDCCD ", incident.location || 'No location'] }), _jsxs("span", { children: ["\uD83D\uDCC5 ", new Date(incident.date).toLocaleDateString()] }), _jsxs("span", { children: ["\uD83D\uDC64 ", incident.reportedBy?.firstName, " ", incident.reportedBy?.lastName] })] })] }), _jsx("span", { className: `px-3 py-1 rounded-full text-sm font-semibold ${incident.status === 'open' ? 'bg-red-100 text-red-800' :
                                    incident.status === 'investigating' ? 'bg-blue-100 text-blue-800' :
                                        incident.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                            'bg-gray-100 text-gray-800'}`, children: incident.status.toUpperCase() })] }) }, incident.id))) }), selectedIncident && (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50", children: _jsxs("div", { className: "bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-96 overflow-y-auto", children: [_jsxs("div", { className: "flex justify-between items-start mb-4", children: [_jsx("h2", { className: "text-2xl font-bold", children: selectedIncident.title }), _jsx("button", { onClick: () => setSelectedIncident(null), className: "text-gray-400 hover:text-gray-600", children: "\u2715" })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "font-semibold text-gray-700", children: "Description" }), _jsx("p", { className: "text-gray-600", children: selectedIncident.description })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "font-semibold text-gray-700", children: "Severity" }), _jsx("p", { className: `px-3 py-1 rounded-full text-sm font-semibold inline-block ${getSeverityColor(selectedIncident.severity)}`, children: selectedIncident.severity.toUpperCase() })] }), _jsxs("div", { children: [_jsx("label", { className: "font-semibold text-gray-700", children: "Status" }), _jsx("p", { className: "text-gray-600", children: selectedIncident.status.toUpperCase() })] }), _jsxs("div", { children: [_jsx("label", { className: "font-semibold text-gray-700", children: "Date" }), _jsx("p", { className: "text-gray-600", children: new Date(selectedIncident.date).toLocaleDateString() })] }), _jsxs("div", { children: [_jsx("label", { className: "font-semibold text-gray-700", children: "Location" }), _jsx("p", { className: "text-gray-600", children: selectedIncident.location || 'Not specified' })] })] }), selectedIncident.actions && selectedIncident.actions.length > 0 && (_jsxs("div", { children: [_jsx("label", { className: "font-semibold text-gray-700 block mb-2", children: "Corrective Actions" }), _jsx("div", { className: "space-y-2", children: selectedIncident.actions.map((action) => (_jsxs("div", { className: "bg-gray-100 p-3 rounded-lg", children: [_jsx("p", { className: "font-semibold", children: action.title }), _jsx("p", { className: "text-sm text-gray-600", children: action.description }), _jsxs("p", { className: "text-sm text-gray-600", children: ["Assigned to: ", action.assignee?.firstName, " ", action.assignee?.lastName] }), _jsxs("p", { className: "text-sm text-gray-600", children: ["Due: ", new Date(action.dueDate).toLocaleDateString()] })] }, action.id))) })] })), selectedIncident.status !== 'closed' && (_jsxs("div", { className: "flex justify-end gap-2 mt-6", children: [_jsx("button", { onClick: () => setSelectedIncident(null), className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100", children: "Close" }), _jsx("button", { onClick: () => handleCloseIncident(selectedIncident.id), className: "px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700", children: "Mark as Closed" })] }))] })] }) }))] }));
};
export default IncidentsPage;
