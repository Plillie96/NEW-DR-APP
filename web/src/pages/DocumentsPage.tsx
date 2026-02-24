import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiDownload, FiFile, FiFileText, FiImage, FiEdit2 } from 'react-icons/fi';

interface Document {
  id: string;
  name: string;
  description?: string;
  url: string;
  type?: string;
  size?: number;
  category?: string;
  createdAt: string;
  createdBy?: { firstName?: string; lastName?: string };
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingDocumentId, setEditingDocumentId] = useState<string | null>(null);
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
      if (!response.ok) throw new Error('Failed to load documents');
      const data = await response.json();
      const normalized = data.map((doc: Document) => ({
        ...doc,
        category: doc.category || doc.type || 'General',
      }));
      setDocuments(normalized);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading documents');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating document');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditDocument = (doc: Document) => {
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

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm('Delete this document?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/documents/${documentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to delete document');
      setSuccess('Document deleted');
      fetchDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting document');
    }
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return { icon: FiFile, color: 'text-red-600' };
    if (type.includes('image')) return { icon: FiImage, color: 'text-blue-600' };
    if (type.includes('text') || type.includes('word') || type.includes('document'))
      return { icon: FiFileText, color: 'text-blue-600' };
    return { icon: FiFile, color: 'text-gray-600' };
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const filteredDocuments = filterCategory === 'all' 
    ? documents 
    : documents.filter((d) => d.category === filterCategory);

  const categories = ['all', ...new Set(documents.map((d) => d.category))];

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
          <h2 className="text-2xl font-bold text-gray-900">Documents</h2>
          <p className="text-sm text-gray-600 mt-1">{filteredDocuments.length} documents</p>
        </div>
        <button
          onClick={() => {
            if (showForm && editingDocumentId) {
              handleCancelEdit();
            } else {
              setEditingDocumentId(null);
              setShowForm(!showForm);
            }
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
        >
          <FiPlus /> Upload
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-blue-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {editingDocumentId ? 'Edit Document' : 'Upload Document'}
          </h3>
          <form onSubmit={handleSaveDocument} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
                <input
                  type="text"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  placeholder="application/pdf"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">URL *</label>
              <input
                type="text"
                required
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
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
                disabled={submitting || !editingDocumentId}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
          {!editingDocumentId && (
            <p className="text-xs text-gray-500 mt-3">
              Upload flow will be enabled with media uploads.
            </p>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <p className="text-sm text-gray-600 font-semibold">Total Documents</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{documents.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <p className="text-sm text-gray-600 font-semibold">Categories</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{new Set(documents.map((d) => d.category)).size}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <p className="text-sm text-gray-600 font-semibold">Total Size</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {formatFileSize(documents.reduce((sum, d) => sum + (d.size || 0), 0))}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <p className="text-sm text-gray-600 font-semibold">Recent</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {documents.length > 0 ? '📄' : '—'}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Category</label>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'all' ? 'All Documents' : cat}
            </option>
          ))}
        </select>
      </div>

      {/* Documents List */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading documents...</div>
      ) : filteredDocuments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-100">
          <FiFile className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Documents</h3>
          <p className="text-gray-600">Upload documents to manage project files</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDocuments.map((doc) => {
            const fileIcon = getFileIcon(doc.type || '');
            const FileIcon = fileIcon.icon;
            return (
              <div key={doc.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="p-3 bg-gray-100 rounded-lg">
                      <FileIcon className={`w-6 h-6 ${fileIcon.color}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900">{doc.name}</h3>
                      <div className="space-y-1 mt-2 text-sm text-gray-600">
                        <p>Size: <span className="font-semibold text-gray-900">{formatFileSize(doc.size || 0)}</span></p>
                        <p>Category: <span className="font-semibold text-gray-900">{doc.category || 'General'}</span></p>
                        <p>Uploaded: <span className="font-semibold text-gray-900">{new Date(doc.createdAt).toLocaleDateString()}</span></p>
                      </div>
                      <div className="mt-3">
                        <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                          {doc.type}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditDocument(doc)}
                      className="p-2 text-gray-600 hover:bg-blue-50 rounded-lg transition"
                      title="Edit"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Download">
                      <FiDownload className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteDocument(doc.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete"
                    >
                      <FiTrash2 className="w-4 h-4" />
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
