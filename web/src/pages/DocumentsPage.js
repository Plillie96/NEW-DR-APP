import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiDownload, FiFile, FiFileText, FiImage, FiEdit2 } from 'react-icons/fi';
export default function DocumentsPage() {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [editingDocumentId, setEditingDocumentId] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        type: '',
        url: '',
        description: '',
    });
    useEffect(() => {
        fetchDocuments();
    }, []);
    const fetchDocuments = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/documents', {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to load documents');
            const data = await response.json();
            const normalized = data.map((doc) => ({
                ...doc,
                category: doc.category || doc.type || 'General',
            }));
            setDocuments(normalized);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error loading documents');
        }
        finally {
            setLoading(false);
        }
    };
    const handleSaveDocument = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.url) {
            setError('Name and URL are required');
            return;
        }
        if (!editingDocumentId) {
            setError('Select a document to edit');
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/documents/${editingDocumentId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: formData.name,
                    type: formData.type,
                    url: formData.url,
                    description: formData.description,
                }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to update document');
            }
            setSuccess('Document updated');
            setEditingDocumentId(null);
            setShowForm(false);
            setFormData({ name: '', type: '', url: '', description: '' });
            fetchDocuments();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error updating document');
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleEditDocument = (doc) => {
        setEditingDocumentId(doc.id);
        setFormData({
            name: doc.name,
            type: doc.type || '',
            url: doc.url,
            description: doc.description || '',
        });
        setShowForm(true);
    };
    const handleCancelEdit = () => {
        setEditingDocumentId(null);
        setFormData({ name: '', type: '', url: '', description: '' });
        setShowForm(false);
    };
    const handleDeleteDocument = async (documentId) => {
        if (!confirm('Delete this document?'))
            return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/documents/${documentId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to delete document');
            setSuccess('Document deleted');
            fetchDocuments();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error deleting document');
        }
    };
    const getFileIcon = (type) => {
        if (type.includes('pdf'))
            return { icon: FiFile, color: 'text-red-600' };
        if (type.includes('image'))
            return { icon: FiImage, color: 'text-blue-600' };
        if (type.includes('text') || type.includes('word') || type.includes('document'))
            return { icon: FiFileText, color: 'text-blue-600' };
        return { icon: FiFile, color: 'text-gray-600' };
    };
    const formatFileSize = (bytes) => {
        if (!bytes)
            return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    };
    const filteredDocuments = filterCategory === 'all'
        ? documents
        : documents.filter((d) => d.category === filterCategory);
    const categories = ['all', ...new Set(documents.map((d) => d.category))];
    return (_jsxs("div", { className: "space-y-6", children: [error && (_jsx("div", { className: "bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg", children: error })), success && (_jsx("div", { className: "bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg", children: success })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-gray-900", children: "Documents" }), _jsxs("p", { className: "text-sm text-gray-600 mt-1", children: [filteredDocuments.length, " documents"] })] }), _jsxs("button", { onClick: () => {
                            if (showForm && editingDocumentId) {
                                handleCancelEdit();
                            }
                            else {
                                setEditingDocumentId(null);
                                setShowForm(!showForm);
                            }
                        }, className: "flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiPlus, {}), " Upload"] })] }), showForm && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-blue-200", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-4", children: editingDocumentId ? 'Edit Document' : 'Upload Document' }), _jsxs("form", { onSubmit: handleSaveDocument, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Name *" }), _jsx("input", { type: "text", required: true, value: formData.name, onChange: (e) => setFormData({ ...formData, name: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Type" }), _jsx("input", { type: "text", value: formData.type, onChange: (e) => setFormData({ ...formData, type: e.target.value }), placeholder: "application/pdf", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "URL *" }), _jsx("input", { type: "text", required: true, value: formData.url, onChange: (e) => setFormData({ ...formData, url: e.target.value }), placeholder: "https://...", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Description" }), _jsx("textarea", { value: formData.description, onChange: (e) => setFormData({ ...formData, description: e.target.value }), rows: 3, className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" })] }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx("button", { type: "button", onClick: handleCancelEdit, className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold", children: "Cancel" }), _jsx("button", { type: "submit", disabled: submitting || !editingDocumentId, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50", children: submitting ? 'Saving...' : 'Save Changes' })] })] }), !editingDocumentId && (_jsx("p", { className: "text-xs text-gray-500 mt-3", children: "Upload flow will be enabled with media uploads." }))] })), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4", children: [_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Total Documents" }), _jsx("p", { className: "text-3xl font-bold text-gray-900 mt-2", children: documents.length })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Categories" }), _jsx("p", { className: "text-3xl font-bold text-gray-900 mt-2", children: new Set(documents.map((d) => d.category)).size })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Total Size" }), _jsx("p", { className: "text-3xl font-bold text-gray-900 mt-2", children: formatFileSize(documents.reduce((sum, d) => sum + (d.size || 0), 0)) })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Recent" }), _jsx("p", { className: "text-3xl font-bold text-gray-900 mt-2", children: documents.length > 0 ? '📄' : '—' })] })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Filter by Category" }), _jsx("select", { value: filterCategory, onChange: (e) => setFilterCategory(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", children: categories.map((cat) => (_jsx("option", { value: cat, children: cat === 'all' ? 'All Documents' : cat }, cat))) })] }), loading ? (_jsx("div", { className: "text-center py-12 text-gray-500", children: "Loading documents..." })) : filteredDocuments.length === 0 ? (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-12 text-center border border-gray-100", children: [_jsx(FiFile, { className: "w-16 h-16 text-gray-400 mx-auto mb-4" }), _jsx("h3", { className: "text-xl font-bold text-gray-900 mb-2", children: "No Documents" }), _jsx("p", { className: "text-gray-600", children: "Upload documents to manage project files" })] })) : (_jsx("div", { className: "space-y-4", children: filteredDocuments.map((doc) => {
                    const fileIcon = getFileIcon(doc.type || '');
                    const FileIcon = fileIcon.icon;
                    return (_jsx("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition", children: _jsxs("div", { className: "flex items-start justify-between", children: [_jsxs("div", { className: "flex items-start gap-4 flex-1", children: [_jsx("div", { className: "p-3 bg-gray-100 rounded-lg", children: _jsx(FileIcon, { className: `w-6 h-6 ${fileIcon.color}` }) }), _jsxs("div", { className: "flex-1", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900", children: doc.name }), _jsxs("div", { className: "space-y-1 mt-2 text-sm text-gray-600", children: [_jsxs("p", { children: ["Size: ", _jsx("span", { className: "font-semibold text-gray-900", children: formatFileSize(doc.size || 0) })] }), _jsxs("p", { children: ["Category: ", _jsx("span", { className: "font-semibold text-gray-900", children: doc.category || 'General' })] }), _jsxs("p", { children: ["Uploaded: ", _jsx("span", { className: "font-semibold text-gray-900", children: new Date(doc.createdAt).toLocaleDateString() })] })] }), _jsx("div", { className: "mt-3", children: _jsx("span", { className: "text-xs font-semibold bg-blue-100 text-blue-800 px-3 py-1 rounded-full", children: doc.type }) })] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => handleEditDocument(doc), className: "p-2 text-gray-600 hover:bg-blue-50 rounded-lg transition", title: "Edit", children: _jsx(FiEdit2, { className: "w-4 h-4" }) }), _jsx("button", { className: "p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition", title: "Download", children: _jsx(FiDownload, { className: "w-4 h-4" }) }), _jsx("button", { onClick: () => handleDeleteDocument(doc.id), className: "p-2 text-red-600 hover:bg-red-50 rounded-lg transition", title: "Delete", children: _jsx(FiTrash2, { className: "w-4 h-4" }) })] })] }) }, doc.id));
                }) }))] }));
}
