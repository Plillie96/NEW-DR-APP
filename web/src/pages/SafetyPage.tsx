import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiAlertTriangle, FiCheckCircle, FiClock, FiEdit2 } from 'react-icons/fi';

interface SafetyObservation {
  id: string;
  notes?: string;
  severity?: string;
  createdAt: string;
  user?: { firstName?: string; lastName?: string };
}

export default function SafetyPage() {
  const [observations, setObservations] = useState<SafetyObservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingObservationId, setEditingObservationId] = useState<string | null>(null);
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
      if (!response.ok) throw new Error('Failed to load safety observations');
      const data = await response.json();
      setObservations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading observations');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveObservation = async (e: React.FormEvent) => {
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving observation');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditObservation = (observation: SafetyObservation) => {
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

  const handleDeleteObservation = async (observationId: string) => {
    if (!confirm('Delete this observation?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/safety/observations/${observationId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to delete observation');
      setSuccess('Observation deleted');
      fetchObservations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting observation');
    }
  };

  const getSeverityColor = (severity: string) => {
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
          <h2 className="text-2xl font-bold text-gray-900">Safety Management</h2>
          <p className="text-sm text-gray-600 mt-1">Track safety observations and incidents</p>
        </div>
        <button
          onClick={() => {
            if (showForm && editingObservationId) {
              handleCancelEdit();
            } else {
              setEditingObservationId(null);
              setShowForm(!showForm);
            }
          }}
          className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition font-semibold"
        >
          <FiPlus /> Report Observation
        </button>
      </div>

      {/* Safety Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-50 rounded-xl shadow-md p-6 border border-red-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-semibold">Critical</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.critical}</p>
            </div>
            <FiAlertTriangle className="w-12 h-12 text-red-600 opacity-20" />
          </div>
        </div>
        <div className="bg-orange-50 rounded-xl shadow-md p-6 border border-orange-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600 font-semibold">High Priority</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{stats.high}</p>
            </div>
            <FiAlertTriangle className="w-12 h-12 text-orange-600 opacity-20" />
          </div>
        </div>
        <div className="bg-yellow-50 rounded-xl shadow-md p-6 border border-yellow-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 font-semibold">Open Issues</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.open}</p>
            </div>
            <FiClock className="w-12 h-12 text-yellow-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Severity</label>
        <select
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          <option value="all">All Observations</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-red-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {editingObservationId ? 'Edit Observation' : 'Report Safety Observation'}
          </h3>
          <form onSubmit={handleSaveObservation} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Observation Type *</label>
              <select
                required
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="">Select type...</option>
                <option value="Hazard">Hazard</option>
                <option value="Near Miss">Near Miss</option>
                <option value="Unsafe Behavior">Unsafe Behavior</option>
                <option value="Injury">Injury</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the observation in detail..."
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Severity</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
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
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold disabled:opacity-50"
              >
                {submitting ? 'Saving...' : editingObservationId ? 'Save Changes' : 'Report'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Observations List */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading observations...</div>
      ) : filteredObservations.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-100">
          <FiCheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Safety Issues</h3>
          <p className="text-gray-600">Great job! Keep up the safe practices</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredObservations.map((observation) => {
            const severity = getSeverityColor(observation.severity || 'Medium');
            const noteParts = (observation.notes || '').split(':');
            const title = (noteParts[0] || 'Observation').trim();
            const description = noteParts.slice(1).join(':').trim() || observation.notes || 'No details provided';
            return (
              <div key={observation.id} className="rounded-xl shadow-md p-6 border border-gray-100 bg-white">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`p-3 rounded-lg ${severity.bg}`}>
                      <FiAlertTriangle className={`w-6 h-6 ${severity.icon}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${severity.bg} ${severity.text}`}>
                          {observation.severity || 'Medium'}
                        </span>
                      </div>
                      <p className="text-gray-600 mt-2">{description}</p>
                      <p className="text-xs text-gray-500 mt-3">
                        {new Date(observation.createdAt).toLocaleDateString()} at {new Date(observation.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditObservation(observation)}
                      className="p-2 text-gray-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <FiEdit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteObservation(observation.id)}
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
