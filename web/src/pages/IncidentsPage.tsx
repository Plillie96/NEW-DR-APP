import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const IncidentsPage = () => {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<any>(null);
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
    } catch (error) {
      console.error('Error fetching incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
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
    } catch (error) {
      console.error('Error creating incident:', error);
    }
  };

  const handleCloseIncident = async (id: string) => {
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
    } catch (error) {
      console.error('Error closing incident:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'investigating':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'closed':
        return <CheckCircle className="w-5 h-5 text-gray-600" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
    }
  };

  if (loading && incidents.length === 0) {
    return <div className="p-6">Loading incidents...</div>;
  }

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Safety Incidents</h1>
          <p className="text-gray-600 mt-1">Track and manage incident reports and corrective actions</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        >
          + Report Incident
        </button>
      </div>

      {/* Incident Form */}
      {showForm && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Report New Incident</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Incident Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="col-span-2 px-4 py-2 border border-gray-300 rounded-lg"
                required
              />
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="col-span-2 px-4 py-2 border border-gray-300 rounded-lg h-24"
                required
              />
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="minor">Minor</option>
                <option value="major">Major</option>
                <option value="critical">Critical</option>
              </select>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="incident">Incident</option>
                <option value="near-miss">Near-Miss</option>
                <option value="injury">Injury</option>
                <option value="equipment-damage">Equipment Damage</option>
              </select>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg"
                required
              />
              <input
                type="text"
                placeholder="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Report Incident
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b">
        {['all', 'open', 'investigating', 'resolved', 'closed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 font-semibold border-b-2 ${
              filter === status
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Incidents List */}
      <div className="space-y-4">
        {incidents.map((incident) => (
          <div
            key={incident.id}
            onClick={() => setSelectedIncident(incident)}
            className="bg-white shadow rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  {getStatusIcon(incident.status)}
                  <h3 className="text-lg font-bold text-gray-900">{incident.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getSeverityColor(incident.severity)}`}>
                    {incident.severity.toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-600">{incident.description}</p>
                <div className="mt-3 flex gap-4 text-sm text-gray-500">
                  <span>📍 {incident.location || 'No location'}</span>
                  <span>📅 {new Date(incident.date).toLocaleDateString()}</span>
                  <span>👤 {incident.reportedBy?.firstName} {incident.reportedBy?.lastName}</span>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                incident.status === 'open' ? 'bg-red-100 text-red-800' :
                incident.status === 'investigating' ? 'bg-blue-100 text-blue-800' :
                incident.status === 'resolved' ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {incident.status.toUpperCase()}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Incident Detail Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold">{selectedIncident.title}</h2>
              <button
                onClick={() => setSelectedIncident(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="font-semibold text-gray-700">Description</label>
                <p className="text-gray-600">{selectedIncident.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-gray-700">Severity</label>
                  <p className={`px-3 py-1 rounded-full text-sm font-semibold inline-block ${getSeverityColor(selectedIncident.severity)}`}>
                    {selectedIncident.severity.toUpperCase()}
                  </p>
                </div>
                <div>
                  <label className="font-semibold text-gray-700">Status</label>
                  <p className="text-gray-600">{selectedIncident.status.toUpperCase()}</p>
                </div>
                <div>
                  <label className="font-semibold text-gray-700">Date</label>
                  <p className="text-gray-600">{new Date(selectedIncident.date).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="font-semibold text-gray-700">Location</label>
                  <p className="text-gray-600">{selectedIncident.location || 'Not specified'}</p>
                </div>
              </div>

              {selectedIncident.actions && selectedIncident.actions.length > 0 && (
                <div>
                  <label className="font-semibold text-gray-700 block mb-2">Corrective Actions</label>
                  <div className="space-y-2">
                    {selectedIncident.actions.map((action: any) => (
                      <div key={action.id} className="bg-gray-100 p-3 rounded-lg">
                        <p className="font-semibold">{action.title}</p>
                        <p className="text-sm text-gray-600">{action.description}</p>
                        <p className="text-sm text-gray-600">Assigned to: {action.assignee?.firstName} {action.assignee?.lastName}</p>
                        <p className="text-sm text-gray-600">Due: {new Date(action.dueDate).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedIncident.status !== 'closed' && (
                <div className="flex justify-end gap-2 mt-6">
                  <button
                    onClick={() => setSelectedIncident(null)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => handleCloseIncident(selectedIncident.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Mark as Closed
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncidentsPage;
