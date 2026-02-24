import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiEdit2, FiMapPin, FiCalendar } from 'react-icons/fi';
export default function ProjectsPage() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingProjectId, setEditingProjectId] = useState(null);
    const [formData, setFormData] = useState({ name: '', address: '', description: '', status: 'active' });
    useEffect(() => {
        fetchProjects();
    }, []);
    const fetchProjects = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/projects', {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to load projects');
            const data = await response.json();
            setProjects(data);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error loading projects');
        }
        finally {
            setLoading(false);
        }
    };
    const handleSaveProject = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.address) {
            setError('Name and address are required');
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const url = editingProjectId
                ? `http://localhost:3000/projects/${editingProjectId}`
                : 'http://localhost:3000/projects';
            const response = await fetch(url, {
                method: editingProjectId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to create project');
            }
            setSuccess(editingProjectId ? 'Project updated successfully!' : 'Project created successfully!');
            setFormData({ name: '', address: '', description: '', status: 'active' });
            setEditingProjectId(null);
            setShowForm(false);
            fetchProjects();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error saving project');
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleEditProject = (project) => {
        setEditingProjectId(project.id);
        setFormData({
            name: project.name,
            address: project.address,
            description: project.description || '',
            status: project.status,
        });
        setShowForm(true);
    };
    const handleCancelEdit = () => {
        setEditingProjectId(null);
        setFormData({ name: '', address: '', description: '', status: 'active' });
        setShowForm(false);
    };
    const handleDeleteProject = async (projectId) => {
        if (!confirm('Delete this project?'))
            return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/projects/${projectId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to delete project');
            setSuccess('Project deleted');
            fetchProjects();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error deleting project');
        }
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'active':
                return 'bg-green-100 text-green-800';
            case 'on-hold':
                return 'bg-yellow-100 text-yellow-800';
            case 'completed':
                return 'bg-gray-100 text-gray-800';
            case 'archived':
                return 'bg-slate-100 text-slate-700';
            default:
                return 'bg-blue-100 text-blue-800';
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [error && (_jsx("div", { className: "bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg", children: error })), success && (_jsx("div", { className: "bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg", children: success })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Projects" }), _jsxs("p", { className: "text-sm text-gray-600 mt-1", children: [projects.length, " total projects"] })] }), _jsxs("button", { onClick: () => {
                            if (showForm && editingProjectId) {
                                handleCancelEdit();
                            }
                            else {
                                setEditingProjectId(null);
                                setShowForm(!showForm);
                            }
                        }, className: "flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiPlus, {}), " New Project"] })] }), showForm && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-blue-200", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-4", children: editingProjectId ? 'Edit Project' : 'Create New Project' }), _jsxs("form", { onSubmit: handleSaveProject, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Project Name *" }), _jsx("input", { type: "text", required: true, value: formData.name, onChange: (e) => setFormData({ ...formData, name: e.target.value }), placeholder: "e.g., Downtown Office Tower", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Address *" }), _jsx("input", { type: "text", required: true, value: formData.address, onChange: (e) => setFormData({ ...formData, address: e.target.value }), placeholder: "e.g., 123 Main Street, NYC", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Description" }), _jsx("textarea", { value: formData.description, onChange: (e) => setFormData({ ...formData, description: e.target.value }), placeholder: "Project details...", rows: 3, className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Status" }), _jsxs("select", { value: formData.status, onChange: (e) => setFormData({ ...formData, status: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", children: [_jsx("option", { value: "active", children: "Active" }), _jsx("option", { value: "on-hold", children: "On Hold" }), _jsx("option", { value: "completed", children: "Completed" }), _jsx("option", { value: "archived", children: "Archived" })] })] }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx("button", { type: "button", onClick: handleCancelEdit, className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold", children: "Cancel" }), _jsx("button", { type: "submit", disabled: submitting, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50", children: submitting ? 'Saving...' : editingProjectId ? 'Save Changes' : 'Create Project' })] })] })] })), loading ? (_jsx("div", { className: "text-center py-12 text-gray-500", children: "Loading projects..." })) : projects.length === 0 ? (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-12 text-center border border-gray-100", children: [_jsx("div", { className: "text-4xl mb-4", children: "\uD83D\uDCCB" }), _jsx("h3", { className: "text-xl font-bold text-gray-900 mb-2", children: "No Projects Yet" }), _jsx("p", { className: "text-gray-600", children: "Create your first project to get started" })] })) : (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: projects.map((project) => (_jsx("div", { className: "bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition", children: _jsxs("div", { className: "p-6", children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 line-clamp-2", children: project.name }), _jsx("span", { className: `text-xs font-semibold px-3 py-1 rounded-full ${getStatusColor(project.status)}`, children: project.status })] }), _jsxs("div", { className: "space-y-2 mb-4 text-sm text-gray-600", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(FiMapPin, { className: "w-4 h-4" }), project.address] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(FiCalendar, { className: "w-4 h-4" }), new Date(project.createdAt).toLocaleDateString()] })] }), project.description && (_jsx("p", { className: "text-sm text-gray-600 mb-4 line-clamp-2", children: project.description })), _jsxs("div", { className: "flex gap-2 pt-4 border-t border-gray-100", children: [_jsxs("button", { onClick: () => handleEditProject(project), className: "flex-1 flex items-center justify-center gap-2 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition", children: [_jsx(FiEdit2, { className: "w-4 h-4" }), " Edit"] }), _jsxs("button", { onClick: () => handleDeleteProject(project.id), className: "flex-1 flex items-center justify-center gap-2 py-2 text-red-600 hover:bg-red-50 rounded-lg transition", children: [_jsx(FiTrash2, { className: "w-4 h-4" }), " Delete"] })] })] }) }, project.id))) }))] }));
}
