import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiEdit2, FiTruck, FiAlertCircle, FiCheck } from 'react-icons/fi';

interface Equipment {
  id: string;
  name: string;
  type: string;
  status: string;
  model?: string;
  serialNumber?: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  hoursInUse?: number;
}

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingEquipmentId, setEditingEquipmentId] = useState<string | null>(null);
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
      if (!response.ok) throw new Error('Failed to load equipment');
      const data = await response.json();
      setEquipment(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading equipment');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEquipment = async (e: React.FormEvent) => {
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving equipment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditEquipment = (item: Equipment) => {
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

  const handleDeleteEquipment = async (equipmentId: string) => {
    if (!confirm('Delete this equipment?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/equipment/${equipmentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to delete equipment');
      setSuccess('Equipment deleted');
      fetchEquipment();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting equipment');
    }
  };

  const getStatusIcon = (status: string) => {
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
          <h2 className="text-2xl font-bold text-gray-900">Equipment</h2>
          <p className="text-sm text-gray-600 mt-1">{filteredEquipment.length} equipment</p>
        </div>
        <button
          onClick={() => {
            if (showForm && editingEquipmentId) {
              handleCancelEdit();
            } else {
              setEditingEquipmentId(null);
              setShowForm(!showForm);
            }
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
        >
          <FiPlus /> Add Equipment
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <p className="text-sm text-gray-600 font-semibold">Total Equipment</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-green-100">
          <p className="text-sm text-green-600 font-semibold">Operational</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{stats.operational}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <p className="text-sm text-gray-600 font-semibold">Retired</p>
          <p className="text-3xl font-bold text-gray-600 mt-2">{stats.retired}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-yellow-100">
          <p className="text-sm text-yellow-600 font-semibold">Maintenance</p>
          <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.maintenance}</p>
        </div>
      </div>

      {/* Filter and Create Form */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Status</label>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Equipment</option>
          <option value="operational">Operational</option>
          <option value="maintenance">Maintenance</option>
          <option value="retired">Retired</option>
        </select>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-blue-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {editingEquipmentId ? 'Edit Equipment' : 'Add Equipment'}
          </h3>
          <form onSubmit={handleSaveEquipment} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Equipment Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Excavator#1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Equipment Type *</label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select type...</option>
                  <option value="Heavy Machinery">Heavy Machinery</option>
                  <option value="Vehicle">Vehicle</option>
                  <option value="Tool">Tool</option>
                  <option value="Power Equipment">Power Equipment</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="operational">Operational</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="retired">Retired</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Model</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="e.g., CAT 320D"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Serial Number</label>
                <input
                  type="text"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  placeholder="e.g., SN-123456"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div />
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
                {submitting ? 'Saving...' : editingEquipmentId ? 'Save Changes' : 'Add Equipment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Equipment List */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading equipment...</div>
      ) : filteredEquipment.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-100">
          <FiTruck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Equipment</h3>
          <p className="text-gray-600">Add equipment to track your assets</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEquipment.map((item) => {
            const statusInfo = getStatusIcon(item.status);
            const StatusIcon = statusInfo.icon;
            return (
              <div key={item.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`p-3 rounded-lg ${statusInfo.bg}`}>
                      <StatusIcon className={`w-6 h-6 ${statusInfo.color}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                      <div className="space-y-1 mt-2 text-sm text-gray-600">
                        <p>Type: <span className="font-semibold text-gray-900">{item.type}</span></p>
                        {item.model && <p>Model: <span className="font-semibold text-gray-900">{item.model}</span></p>}
                        {item.serialNumber && <p>Serial: <span className="font-semibold text-gray-900">{item.serialNumber}</span></p>}
                      </div>
                      <div className="mt-3">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusInfo.bg}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditEquipment(item)}
                      className="p-2 text-gray-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteEquipment(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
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
