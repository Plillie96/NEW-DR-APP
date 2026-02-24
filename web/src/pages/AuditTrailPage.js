import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { FiDownload, FiRefreshCw, FiSearch, FiBarChart, FiAlertTriangle } from 'react-icons/fi';
export default function AuditTrailPage() {
    const [activeTab, setActiveTab] = useState('trail');
    // Audit trail state
    const [auditLogs, setAuditLogs] = useState([]);
    const [loadingAudit, setLoadingAudit] = useState(false);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        type: '', // checkout, checkin, issue
    });
    // Issues state
    const [issues, setIssues] = useState([]);
    const [loadingIssues, setLoadingIssues] = useState(false);
    // Stats state
    const [stats, setStats] = useState(null);
    const [loadingStats, setLoadingStats] = useState(false);
    // Fetch audit trail
    const fetchAuditTrail = async () => {
        setLoadingAudit(true);
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams();
            if (filters.startDate)
                params.append('startDate', filters.startDate);
            if (filters.endDate)
                params.append('endDate', filters.endDate);
            if (filters.type)
                params.append('type', filters.type);
            const response = await fetch(`http://localhost:3000/tool-crib/audit-trail?${params.toString()}`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (response.ok) {
                const data = await response.json();
                setAuditLogs(data);
            }
        }
        catch (error) {
            console.error('Error fetching audit trail:', error);
        }
        finally {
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
        }
        catch (error) {
            console.error('Error fetching issues:', error);
        }
        finally {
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
        }
        catch (error) {
            console.error('Error fetching stats:', error);
        }
        finally {
            setLoadingStats(false);
        }
    };
    useEffect(() => {
        if (activeTab === 'trail') {
            fetchAuditTrail();
        }
        else if (activeTab === 'issues') {
            fetchIssues();
        }
        else if (activeTab === 'stats') {
            fetchStats();
        }
    }, [activeTab]);
    const exportToCSV = (data, filename) => {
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
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex gap-2 border-b border-gray-200 flex-wrap", children: [_jsxs("button", { onClick: () => setActiveTab('trail'), className: `px-6 py-3 font-semibold border-b-2 transition ${activeTab === 'trail'
                            ? 'border-orange-600 text-orange-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: [_jsx(FiSearch, { className: "inline mr-2" }), " Audit Trail"] }), _jsxs("button", { onClick: () => setActiveTab('issues'), className: `px-6 py-3 font-semibold border-b-2 transition ${activeTab === 'issues'
                            ? 'border-orange-600 text-orange-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: [_jsx(FiAlertTriangle, { className: "inline mr-2" }), " Tool Issues"] }), _jsxs("button", { onClick: () => setActiveTab('stats'), className: `px-6 py-3 font-semibold border-b-2 transition ${activeTab === 'stats'
                            ? 'border-orange-600 text-orange-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: [_jsx(FiBarChart, { className: "inline mr-2" }), " Usage Statistics"] })] }), activeTab === 'trail' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900", children: "Audit Trail - Tool Crib Log" }), _jsxs("button", { onClick: () => fetchAuditTrail(), disabled: loadingAudit, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiRefreshCw, { className: `inline mr-2 ${loadingAudit ? 'animate-spin' : ''}` }), "Refresh"] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4 mb-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Start Date" }), _jsx("input", { type: "date", value: filters.startDate, onChange: (e) => setFilters({ ...filters, startDate: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "End Date" }), _jsx("input", { type: "date", value: filters.endDate, onChange: (e) => setFilters({ ...filters, endDate: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Event Type" }), _jsxs("select", { value: filters.type, onChange: (e) => setFilters({ ...filters, type: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", children: [_jsx("option", { value: "", children: "All Events" }), _jsx("option", { value: "checkout", children: "Check Out" }), _jsx("option", { value: "checkin", children: "Check In" }), _jsx("option", { value: "issue", children: "Issue Reported" })] })] }), _jsx("div", { className: "flex items-end", children: _jsx("button", { onClick: () => fetchAuditTrail(), className: "w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold", children: "Apply Filters" }) })] }), loadingAudit ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "Loading audit trail..." })) : auditLogs.length === 0 ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "No records found" })) : (_jsx("div", { className: "space-y-3", children: auditLogs.map((log, idx) => (_jsx("div", { className: "flex items-start gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition", children: _jsxs("div", { className: "flex-1", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: `text-xs font-semibold uppercase px-2 py-1 rounded ${log.action === 'checkout'
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : log.action === 'checkin'
                                                        ? 'bg-green-100 text-green-700'
                                                        : 'bg-red-100 text-red-700'}`, children: log.action }), _jsx("p", { className: "font-semibold text-gray-900", children: log.changes?.tool })] }), _jsx("p", { className: "text-sm text-gray-600 mt-1", children: log.changes?.employee || log.user?.firstName || 'System' }), log.changes?.jobsite && (_jsxs("p", { className: "text-sm text-gray-600", children: ["\uD83D\uDCCD ", log.changes.jobsite] })), log.changes?.condition && (_jsxs("p", { className: "text-sm text-gray-600", children: ["Condition: ", log.changes.condition] })), _jsx("p", { className: "text-xs text-gray-500 mt-2", children: new Date(log.createdAt).toLocaleString() })] }) }, idx))) })), auditLogs.length > 0 && (_jsxs("button", { onClick: () => exportToCSV(auditLogs, 'tool-crib-audit.csv'), className: "mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold", children: [_jsx(FiDownload, { className: "inline mr-2" }), " Export to CSV"] }))] })), activeTab === 'issues' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900", children: "Tool Issues & Damage Report" }), _jsxs("button", { onClick: fetchIssues, disabled: loadingIssues, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiRefreshCw, { className: `inline mr-2 ${loadingIssues ? 'animate-spin' : ''}` }), "Refresh"] })] }), loadingIssues ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "Loading issues..." })) : issues.length === 0 ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "No tool issues reported. Great job maintaining equipment!" })) : (_jsx("div", { className: "space-y-3", children: issues.map((issue) => (_jsxs("div", { className: `flex items-start gap-4 p-4 rounded-lg border-2 ${issue.returnedCondition === 'missing'
                                ? 'bg-red-50 border-red-300'
                                : 'bg-yellow-50 border-yellow-300'}`, children: [_jsx(FiAlertTriangle, { className: `w-6 h-6 flex-shrink-0 mt-1 ${issue.returnedCondition === 'missing' ? 'text-red-600' : 'text-yellow-600'}` }), _jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "font-semibold text-gray-900", children: issue.tool.name }), _jsxs("div", { className: "text-sm text-gray-700 mt-2 space-y-1", children: [_jsxs("p", { children: [_jsx("strong", { children: "Returned by:" }), " ", issue.badge.employee.firstName, ' ', issue.badge.employee.lastName] }), _jsxs("p", { children: [_jsx("strong", { children: "Condition:" }), ' ', _jsx("span", { className: `uppercase ${issue.returnedCondition === 'missing'
                                                                ? 'text-red-700 font-bold'
                                                                : 'text-yellow-700'}`, children: issue.returnedCondition })] }), _jsxs("p", { children: [_jsx("strong", { children: "Returned:" }), ' ', new Date(issue.returnedAt).toLocaleString()] }), issue.jobsite && _jsxs("p", { children: [_jsx("strong", { children: "Was at:" }), " ", issue.jobsite] })] })] })] }, issue.id))) })), issues.length > 0 && (_jsxs("button", { onClick: () => exportToCSV(issues, 'tool-issues-report.csv'), className: "mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold", children: [_jsx(FiDownload, { className: "inline mr-2" }), " Export Issues Report"] }))] })), activeTab === 'stats' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900", children: "Tool Usage Statistics" }), _jsxs("button", { onClick: fetchStats, disabled: loadingStats, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiRefreshCw, { className: `inline mr-2 ${loadingStats ? 'animate-spin' : ''}` }), "Refresh"] })] }), loadingStats ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "Loading statistics..." })) : stats ? (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-blue-50 rounded-lg p-4 border border-blue-200", children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Total Checkouts" }), _jsx("p", { className: "text-3xl font-bold text-blue-600 mt-1", children: stats.totalCheckouts })] }), _jsxs("div", { className: "bg-green-50 rounded-lg p-4 border border-green-200", children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Active Checkouts" }), _jsx("p", { className: "text-3xl font-bold text-green-600 mt-1", children: stats.activeCheckouts })] }), _jsxs("div", { className: "bg-red-50 rounded-lg p-4 border border-red-200", children: [_jsx("p", { className: "text-sm text-gray-600 font-semibold", children: "Damaged/Missing" }), _jsx("p", { className: "text-3xl font-bold text-red-600 mt-1", children: (stats.damageHistory || 0) + (stats.missingTools || 0) })] })] }), stats.topUsers && stats.topUsers.length > 0 && (_jsxs("div", { children: [_jsx("h4", { className: "font-semibold text-gray-900 mb-3", children: "Top Tool Users" }), _jsx("div", { className: "space-y-2", children: stats.topUsers.map((user, idx) => (_jsxs("div", { className: "flex items-center justify-between p-3 bg-gray-50 rounded", children: [_jsxs("p", { className: "text-gray-900", children: [idx + 1, ". ", user.name] }), _jsxs("span", { className: "text-sm font-semibold text-orange-600", children: [user.count, " checkouts"] })] }, idx))) })] })), stats.toolsByJobsite && stats.toolsByJobsite.length > 0 && (_jsxs("div", { children: [_jsx("h4", { className: "font-semibold text-gray-900 mb-3", children: "Tools by Jobsite" }), _jsx("div", { className: "space-y-2", children: stats.toolsByJobsite.map((js, idx) => (_jsxs("div", { className: "flex items-center justify-between p-3 bg-gray-50 rounded", children: [_jsx("p", { className: "text-gray-900", children: js.jobsite }), _jsxs("span", { className: "text-sm font-semibold text-blue-600", children: [js.count, " tools"] })] }, idx))) })] })), _jsxs("p", { className: "text-sm text-gray-600 border-t pt-4", children: [_jsx("strong", { children: "Average Checkout Duration:" }), " ", stats.averageCheckoutDuration] })] })) : (_jsx("div", { className: "text-center text-gray-500 py-8", children: "No statistics available" }))] }))] }));
}
