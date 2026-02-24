import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiEdit2, FiClock, FiCalendar } from 'react-icons/fi';

interface TimeEntry {
  id: string;
  date: string;
  startTime?: string;
  endTime?: string;
  hours: number;
  description?: string;
  projectId: string;
  userId?: string;
  project?: { id: string; name: string };
  costCode?: { id: string; code: string };
}

interface Project {
  id: string;
  name: string;
  costCodes: Array<{ id: string; code: string; description?: string }>;
}

export default function TimeEntriesPage() {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedCostCodeId, setSelectedCostCodeId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    startTime: '08:00',
    endTime: '17:00',
    description: '',
  });

  useEffect(() => {
    fetchTimeEntries();
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      const project = projects.find((p) => p.id === selectedProjectId);
      const firstCostCode = project?.costCodes?.[0]?.id || '';
      setSelectedCostCodeId(firstCostCode);
    }
  }, [selectedProjectId, projects]);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/projects', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to load projects');
      const data = await response.json();
      setProjects(data);
      if (data.length > 0) {
        setSelectedProjectId(data[0].id);
        const firstCostCode = data[0]?.costCodes?.[0]?.id || '';
        setSelectedCostCodeId(firstCostCode);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading projects');
    }
  };

  const fetchTimeEntries = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/time-entries', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to load time entries');
      const data = await response.json();
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading time entries');
    } finally {
      setLoading(false);
    }
  };

  const calculateHours = (startTime: string, endTime: string) => {
    const start = parseInt(startTime.split(':')[0]) + parseInt(startTime.split(':')[1]) / 60;
    const end = parseInt(endTime.split(':')[0]) + parseInt(endTime.split(':')[1]) / 60;
    return Math.round((end - start) * 100) / 100;
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.date || !formData.startTime || !formData.endTime) {
      setError('Date and times are required');
      return;
    }

    if (!selectedProjectId || !selectedCostCodeId) {
      setError('Project and cost code are required');
      return;
    }

    const hours = calculateHours(formData.startTime, formData.endTime);
    if (hours <= 0) {
      setError('End time must be after start time');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const url = editingEntryId
        ? `http://localhost:3000/time-entries/${editingEntryId}`
        : 'http://localhost:3000/time-entries';
      const response = await fetch(url, {
        method: editingEntryId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: new Date(formData.date).toISOString(),
          hours,
          description: formData.description,
          projectId: selectedProjectId,
          costCodeId: selectedCostCodeId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create time entry');
      }

      setSuccess(editingEntryId ? 'Time entry updated!' : 'Time entry created!');
      setFormData({
        date: new Date().toISOString().split('T')[0],
        startTime: '08:00',
        endTime: '17:00',
        description: '',
      });
      setEditingEntryId(null);
      setShowForm(false);
      fetchTimeEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving time entry');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditEntry = (entry: TimeEntry) => {
    setEditingEntryId(entry.id);
    setSelectedProjectId(entry.projectId);
    setSelectedCostCodeId(entry.costCode?.id || '');
    const dateValue = new Date(entry.date).toISOString().split('T')[0];
    const startTime = '08:00';
    const endTime = (() => {
      const totalMinutes = Math.round((entry.hours || 0) * 60);
      const startParts = startTime.split(':').map(Number);
      const minutes = startParts[0] * 60 + startParts[1] + totalMinutes;
      const hours = Math.floor(minutes / 60) % 24;
      const mins = minutes % 60;
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    })();

    setFormData({
      date: dateValue,
      startTime,
      endTime,
      description: entry.description || '',
    });
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingEntryId(null);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      startTime: '08:00',
      endTime: '17:00',
      description: '',
    });
    setShowForm(false);
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!confirm('Delete this time entry?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/time-entries/${entryId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to delete entry');
      setSuccess('Time entry deleted');
      fetchTimeEntries();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting entry');
    }
  };

  const filteredEntries = entries.filter((e) => {
    const entryDate = new Date(e.date).toISOString().split('T')[0];
    return entryDate === filterDate;
  });
  
  const totalHours = entries.reduce((sum, e) => sum + (e.hours || 0), 0);
  const weekHours = entries
    .filter((e) => {
      const entryDate = new Date(e.date);
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - entryDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7;
    })
    .reduce((sum, e) => sum + (e.hours || 0), 0);

  const stats = {
    total: Math.round(totalHours * 100) / 100,
    week: Math.round(weekHours * 100) / 100,
    today: Math.round(filteredEntries.reduce((sum, e) => sum + (e.hours || 0), 0) * 100) / 100,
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
          <h2 className="text-2xl font-bold text-gray-900">Time Tracking</h2>
          <p className="text-sm text-gray-600 mt-1">Track your work hours</p>
        </div>
        <button
          onClick={() => {
            if (showForm && editingEntryId) {
              handleCancelEdit();
            } else {
              setEditingEntryId(null);
              setShowForm(!showForm);
            }
          }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-semibold"
        >
          <FiPlus /> Log Time
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-semibold">Today</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.today}h</p>
            </div>
            <FiClock className="w-12 h-12 text-blue-500 opacity-20" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-semibold">This Week</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.week}h</p>
            </div>
            <FiCalendar className="w-12 h-12 text-green-500 opacity-20" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-semibold">Total</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}h</p>
            </div>
            <FiClock className="w-12 h-12 text-purple-500 opacity-20" />
          </div>
        </div>
      </div>

      {/* Date Filter */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Date</label>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-blue-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            {editingEntryId ? 'Edit Time Entry' : 'Log Time Entry'}
          </h3>
          <form onSubmit={handleSaveEntry} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Date *</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Project *</label>
                <select
                  required
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select project...</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Cost Code *</label>
                <select
                  required
                  value={selectedCostCodeId}
                  onChange={(e) => setSelectedCostCodeId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select cost code...</option>
                  {projects
                    .find((p) => p.id === selectedProjectId)
                    ?.costCodes?.map((code) => (
                      <option key={code.id} value={code.id}>
                        {code.code}{code.description ? ` - ${code.description}` : ''}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Start Time *</label>
                <input
                  type="time"
                  required
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">End Time *</label>
                <input
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="What did you work on?"
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900 font-semibold">
                Hours: <span className="text-lg">{calculateHours(formData.startTime, formData.endTime)}h</span>
              </p>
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
                {submitting ? 'Saving...' : editingEntryId ? 'Save Changes' : 'Log Time'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Time Entries List */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading time entries...</div>
      ) : filteredEntries.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-100">
          <FiClock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Time Entries</h3>
          <p className="text-gray-600">Log your first time entry for this date</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry) => (
            <div key={entry.id} className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">
                      {entry.project?.name || 'Project'}
                    </h3>
                    <span className="text-lg font-bold text-blue-600">{entry.hours}h</span>
                    {entry.costCode?.code && (
                      <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        {entry.costCode.code}
                      </span>
                    )}
                  </div>
                  {entry.description && (
                    <p className="text-gray-600 mb-3">{entry.description}</p>
                  )}
                  <p className="text-sm text-gray-500">
                    {new Date(entry.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditEntry(entry)}
                    className="p-2 text-gray-600 hover:bg-blue-50 rounded-lg transition"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteEntry(entry.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
