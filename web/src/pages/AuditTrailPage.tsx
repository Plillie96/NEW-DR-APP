import { useState, useEffect } from 'react';
import { FiDownload, FiRefreshCw, FiSearch, FiBarChart, FiAlertTriangle } from 'react-icons/fi';

export default function AuditTrailPage() {
  const [activeTab, setActiveTab] = useState<'trail' | 'issues' | 'stats'>('trail');
  
  // Audit trail state
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    type: '', // checkout, checkin, issue
  });

  // Issues state
  const [issues, setIssues] = useState<any[]>([]);
  const [loadingIssues, setLoadingIssues] = useState(false);

  // Stats state
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Fetch audit trail
  const fetchAuditTrail = async () => {
    setLoadingAudit(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.type) params.append('type', filters.type);

      const response = await fetch(
        `http://localhost:3000/tool-crib/audit-trail?${params.toString()}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.ok) {
        const data = await response.json();
        setAuditLogs(data);
      }
    } catch (error) {
      console.error('Error fetching audit trail:', error);
    } finally {
      setLoadingAudit(false);
    }
  };

  // Fetch tool issues
  const fetchIssues = async () => {
    setLoadingIssues(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/tool-crib/issues', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setIssues(data);
      }
    } catch (error) {
      console.error('Error fetching issues:', error);
    } finally {
      setLoadingIssues(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/tool-crib/stats', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'trail') {
      fetchAuditTrail();
    } else if (activeTab === 'issues') {
      fetchIssues();
    } else if (activeTab === 'stats') {
      fetchStats();
    }
  }, [activeTab]);

  const exportToCSV = (data: any[], filename: string) => {
    const csv = [
      Object.keys(data[0]).join(','),
      ...data.map((row) => Object.values(row).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 flex-wrap">
        <button
          onClick={() => setActiveTab('trail')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${
            activeTab === 'trail'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiSearch className="inline mr-2" /> Audit Trail
        </button>
        <button
          onClick={() => setActiveTab('issues')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${
            activeTab === 'issues'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiAlertTriangle className="inline mr-2" /> Tool Issues
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${
            activeTab === 'stats'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiBarChart className="inline mr-2" /> Usage Statistics
        </button>
      </div>

      {/* AUDIT TRAIL TAB */}
      {activeTab === 'trail' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Audit Trail - Tool Crib Log</h3>
            <button
              onClick={() => fetchAuditTrail()}
              disabled={loadingAudit}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              <FiRefreshCw className={`inline mr-2 ${loadingAudit ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Event Type</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">All Events</option>
                <option value="checkout">Check Out</option>
                <option value="checkin">Check In</option>
                <option value="issue">Issue Reported</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => fetchAuditTrail()}
                className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold"
              >
                Apply Filters
              </button>
            </div>
          </div>

          {loadingAudit ? (
            <div className="text-center text-gray-500 py-8">Loading audit trail...</div>
          ) : auditLogs.length === 0 ? (
            <div className="text-center text-gray-500 py-8">No records found</div>
          ) : (
            <div className="space-y-3">
              {auditLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-semibold uppercase px-2 py-1 rounded ${
                          log.action === 'checkout'
                            ? 'bg-blue-100 text-blue-700'
                            : log.action === 'checkin'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {log.action}
                      </span>
                      <p className="font-semibold text-gray-900">{log.changes?.tool}</p>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {log.changes?.employee || log.user?.firstName || 'System'}
                    </p>
                    {log.changes?.jobsite && (
                      <p className="text-sm text-gray-600">📍 {log.changes.jobsite}</p>
                    )}
                    {log.changes?.condition && (
                      <p className="text-sm text-gray-600">Condition: {log.changes.condition}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(log.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {auditLogs.length > 0 && (
            <button
              onClick={() => exportToCSV(auditLogs, 'tool-crib-audit.csv')}
              className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
            >
              <FiDownload className="inline mr-2" /> Export to CSV
            </button>
          )}
        </div>
      )}

      {/* ISSUES TAB */}
      {activeTab === 'issues' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Tool Issues & Damage Report</h3>
            <button
              onClick={fetchIssues}
              disabled={loadingIssues}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              <FiRefreshCw className={`inline mr-2 ${loadingIssues ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {loadingIssues ? (
            <div className="text-center text-gray-500 py-8">Loading issues...</div>
          ) : issues.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              No tool issues reported. Great job maintaining equipment!
            </div>
          ) : (
            <div className="space-y-3">
              {issues.map((issue) => (
                <div
                  key={issue.id}
                  className={`flex items-start gap-4 p-4 rounded-lg border-2 ${
                    issue.returnedCondition === 'missing'
                      ? 'bg-red-50 border-red-300'
                      : 'bg-yellow-50 border-yellow-300'
                  }`}
                >
                  <FiAlertTriangle
                    className={`w-6 h-6 flex-shrink-0 mt-1 ${
                      issue.returnedCondition === 'missing' ? 'text-red-600' : 'text-yellow-600'
                    }`}
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{issue.tool.name}</p>
                    <div className="text-sm text-gray-700 mt-2 space-y-1">
                      <p>
                        <strong>Returned by:</strong> {issue.badge.employee.firstName}{' '}
                        {issue.badge.employee.lastName}
                      </p>
                      <p>
                        <strong>Condition:</strong>{' '}
                        <span
                          className={`uppercase ${
                            issue.returnedCondition === 'missing'
                              ? 'text-red-700 font-bold'
                              : 'text-yellow-700'
                          }`}
                        >
                          {issue.returnedCondition}
                        </span>
                      </p>
                      <p>
                        <strong>Returned:</strong>{' '}
                        {new Date(issue.returnedAt).toLocaleString()}
                      </p>
                      {issue.jobsite && <p><strong>Was at:</strong> {issue.jobsite}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {issues.length > 0 && (
            <button
              onClick={() => exportToCSV(issues, 'tool-issues-report.csv')}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
            >
              <FiDownload className="inline mr-2" /> Export Issues Report
            </button>
          )}
        </div>
      )}

      {/* STATS TAB */}
      {activeTab === 'stats' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Tool Usage Statistics</h3>
            <button
              onClick={fetchStats}
              disabled={loadingStats}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              <FiRefreshCw className={`inline mr-2 ${loadingStats ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {loadingStats ? (
            <div className="text-center text-gray-500 py-8">Loading statistics...</div>
          ) : stats ? (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-sm text-gray-600 font-semibold">Total Checkouts</p>
                  <p className="text-3xl font-bold text-blue-600 mt-1">
                    {stats.totalCheckouts}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <p className="text-sm text-gray-600 font-semibold">Active Checkouts</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">
                    {stats.activeCheckouts}
                  </p>
                </div>
                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <p className="text-sm text-gray-600 font-semibold">Damaged/Missing</p>
                  <p className="text-3xl font-bold text-red-600 mt-1">
                    {(stats.damageHistory || 0) + (stats.missingTools || 0)}
                  </p>
                </div>
              </div>

              {/* Top Users */}
              {stats.topUsers && stats.topUsers.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Top Tool Users</h4>
                  <div className="space-y-2">
                    {stats.topUsers.map((user: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <p className="text-gray-900">
                          {idx + 1}. {user.name}
                        </p>
                        <span className="text-sm font-semibold text-orange-600">
                          {user.count} checkouts
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tools by Jobsite */}
              {stats.toolsByJobsite && stats.toolsByJobsite.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Tools by Jobsite</h4>
                  <div className="space-y-2">
                    {stats.toolsByJobsite.map((js: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <p className="text-gray-900">{js.jobsite}</p>
                        <span className="text-sm font-semibold text-blue-600">
                          {js.count} tools
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-sm text-gray-600 border-t pt-4">
                <strong>Average Checkout Duration:</strong> {stats.averageCheckoutDuration}
              </p>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">No statistics available</div>
          )}
        </div>
      )}
    </div>
  );
}
