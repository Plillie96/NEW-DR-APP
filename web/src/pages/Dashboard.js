import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../store/auth';
import { FiLogOut, FiHome, FiFolder, FiClipboard, FiPackage, FiTruck, FiAlertTriangle, FiFile, FiMenu, FiX, FiPlus, FiClock, FiTrash2, FiEdit2, FiDownload, FiUpload, FiCloud, FiBox, FiMenu as FiBar3 } from 'react-icons/fi';
import ProjectsPage from './ProjectsPage';
import InventoryPage from './InventoryPage';
import EquipmentPage from './EquipmentPage';
import SafetyPage from './SafetyPage';
import DocumentsPage from './DocumentsPage';
import TimeEntriesPage from './TimeEntriesPage';
import ToolCribPage from './ToolCribPage';
import ConsumablesPage from './ConsumablesPage';
import AuditTrailPage from './AuditTrailPage';
import SignaturePad from '../components/SignaturePad';
export default function Dashboard() {
    const { user, logout } = useAuthStore();
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    // Daily Reports state
    const [projects, setProjects] = useState([]);
    const [dailyReports, setDailyReports] = useState([]);
    const [selectedProject, setSelectedProject] = useState('');
    const [showNewReportForm, setShowNewReportForm] = useState(false);
    const [loadingProjects, setLoadingProjects] = useState(false);
    const [loadingReports, setLoadingReports] = useState(false);
    const [editingReportId, setEditingReportId] = useState(null);
    const [formData, setFormData] = useState({
        date: '',
        projectId: '',
        manpower: '',
        equipment: '',
        notes: '',
        weather: '',
        temperature: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [uploadedFiles, setUploadedFiles] = useState(null);
    const [showSignatureModal, setShowSignatureModal] = useState(false);
    const [signingReportId, setSigningReportId] = useState(null);
    const [fetchingWeather, setFetchingWeather] = useState(false);
    const signatureRef = useRef(null);
    // Fetch projects when Daily Reports page is opened
    useEffect(() => {
        if (currentPage === 'daily-reports') {
            fetchProjects();
        }
    }, [currentPage]);
    // Fetch daily reports when project is selected
    useEffect(() => {
        if (selectedProject && currentPage === 'daily-reports') {
            fetchDailyReports(selectedProject);
        }
    }, [selectedProject, currentPage]);
    const fetchProjects = async () => {
        setLoadingProjects(true);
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
            if (data.length > 0 && !selectedProject) {
                setSelectedProject(data[0].id);
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error loading projects');
        }
        finally {
            setLoadingProjects(false);
        }
    };
    const fetchDailyReports = async (projectId) => {
        setLoadingReports(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/daily-reports/project/${projectId}`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to load daily reports');
            const data = await response.json();
            setDailyReports(data);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error loading daily reports');
        }
        finally {
            setLoadingReports(false);
        }
    };
    const handleSaveReport = async (e) => {
        e.preventDefault();
        if (!formData.date || !selectedProject) {
            setError('Date and project are required');
            return;
        }
        setSubmitting(true);
        setError('');
        setSuccess('');
        try {
            const token = localStorage.getItem('token');
            const url = editingReportId
                ? `http://localhost:3000/daily-reports/${editingReportId}`
                : 'http://localhost:3000/daily-reports';
            const response = await fetch(url, {
                method: editingReportId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    date: new Date(formData.date).toISOString(),
                    projectId: selectedProject,
                    summary: formData.notes,
                    weather: formData.weather || null,
                    temperature: formData.temperature ? parseFloat(formData.temperature) : null,
                    weatherSource: formData.weather ? 'Manual' : null,
                    sections: [
                        formData.manpower
                            ? { title: 'Manpower', content: formData.manpower, order: 1 }
                            : null,
                        formData.equipment
                            ? { title: 'Equipment', content: formData.equipment, order: 2 }
                            : null,
                    ].filter(Boolean),
                }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to create daily report');
            }
            const savedReport = await response.json();
            // Upload media files if any
            if (uploadedFiles && uploadedFiles.length > 0) {
                await handleUploadMedia(savedReport.id);
            }
            setSuccess(editingReportId ? 'Daily report updated successfully!' : 'Daily report created successfully!');
            setFormData({ date: '', projectId: selectedProject, manpower: '', equipment: '', notes: '', weather: '', temperature: '' });
            setEditingReportId(null);
            setShowNewReportForm(false);
            setUploadedFiles(null);
            fetchDailyReports(selectedProject);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error saving daily report');
        }
        finally {
            setSubmitting(false);
        }
    };
    const handleFetchWeather = async () => {
        setFetchingWeather(true);
        setError('');
        try {
            // Try to get geolocation
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(async (position) => {
                    const { latitude, longitude } = position.coords;
                    const token = localStorage.getItem('token');
                    const response = await fetch(`http://localhost:3000/daily-reports/weather/fetch?lat=${latitude}&lon=${longitude}`, { headers: { 'Authorization': `Bearer ${token}` } });
                    if (response.ok) {
                        const weather = await response.json();
                        setFormData({
                            ...formData,
                            weather: weather.weather,
                            temperature: weather.temperature.toString(),
                        });
                        setSuccess('Weather data fetched successfully!');
                    }
                    else {
                        throw new Error('Failed to fetch weather');
                    }
                    setFetchingWeather(false);
                }, () => {
                    setError('Location access denied. Please enter weather manually.');
                    setFetchingWeather(false);
                });
            }
            else {
                setError('Geolocation not supported. Please enter weather manually.');
                setFetchingWeather(false);
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error fetching weather');
            setFetchingWeather(false);
        }
    };
    const handleUploadMedia = async (reportId) => {
        if (!uploadedFiles || uploadedFiles.length === 0)
            return;
        const formDataMultipart = new FormData();
        Array.from(uploadedFiles).forEach((file) => {
            formDataMultipart.append('files', file);
        });
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:3000/daily-reports/${reportId}/media`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formDataMultipart,
        });
        if (!response.ok) {
            throw new Error('Failed to upload media');
        }
    };
    const handleDownloadPdf = async (reportId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/daily-reports/${reportId}/pdf`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to generate PDF');
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `daily-report-${reportId}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            setSuccess('PDF downloaded successfully!');
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error downloading PDF');
        }
    };
    const handleSignOff = async () => {
        if (!signingReportId || !signatureRef.current)
            return;
        if (signatureRef.current.isEmpty()) {
            setError('Please provide a signature');
            return;
        }
        try {
            const signatureData = signatureRef.current.toDataURL();
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/daily-reports/${signingReportId}/sign-off`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    signOffBy: `${user?.firstName} ${user?.lastName}`,
                    signatureData,
                }),
            });
            if (!response.ok)
                throw new Error('Failed to sign off report');
            setSuccess('Report signed off successfully!');
            setShowSignatureModal(false);
            setSigningReportId(null);
            if (signatureRef.current) {
                signatureRef.current.clear();
            }
            fetchDailyReports(selectedProject);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error signing off report');
        }
    };
    const handleEditReport = (report) => {
        const manpowerSection = report.sections?.find((section) => section.title === 'Manpower');
        const equipmentSection = report.sections?.find((section) => section.title === 'Equipment');
        setEditingReportId(report.id);
        setFormData({
            date: new Date(report.date).toISOString().split('T')[0],
            projectId: report.projectId,
            manpower: manpowerSection?.content || '',
            equipment: equipmentSection?.content || '',
            notes: report.summary || report.notes || '',
            weather: report.weather || '',
            temperature: report.temperature?.toString() || '',
        });
        setShowNewReportForm(true);
    };
    const handleCancelReportEdit = () => {
        setEditingReportId(null);
        setFormData({ date: '', projectId: selectedProject, manpower: '', equipment: '', notes: '', weather: '', temperature: '' });
        setShowNewReportForm(false);
        setUploadedFiles(null);
    };
    const handleDeleteReport = async (reportId) => {
        if (!confirm('Are you sure you want to delete this report?'))
            return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/daily-reports/${reportId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok)
                throw new Error('Failed to delete report');
            setSuccess('Report deleted successfully');
            fetchDailyReports(selectedProject);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Error deleting report');
        }
    };
    const navigationItems = [
        { id: 'dashboard', label: 'Dashboard', icon: FiHome },
        { id: 'projects', label: 'Projects', icon: FiFolder },
        { id: 'daily-reports', label: 'Daily Reports', icon: FiClipboard },
        { id: 'inventory', label: 'Inventory', icon: FiPackage },
        { id: 'equipment', label: 'Equipment', icon: FiTruck },
        { id: 'safety', label: 'Safety', icon: FiAlertTriangle },
        { id: 'documents', label: 'Documents', icon: FiFile },
        { id: 'time-entries', label: 'Time Tracking', icon: FiClock },
        // Tool Crib Section
        { id: 'tool-crib', label: 'Tool Crib', icon: FiBox },
        { id: 'consumables', label: 'Consumables', icon: FiPackage },
        { id: 'audit-trail', label: 'Audit Trail', icon: FiBar3 },
    ];
    const dashboardMetrics = [
        { label: 'Active Projects', value: '3', change: '+2.1%', trend: 'up' },
        { label: 'Total Tasks', value: '24', change: '+12.5%', trend: 'up' },
        { label: 'Completed Tasks', value: '18', change: '+8.2%', trend: 'up' },
        { label: 'In Progress', value: '6', change: '-3.2%', trend: 'down' },
    ];
    return (_jsxs("div", { className: "flex h-screen bg-gray-50", children: [_jsxs("div", { className: `${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-gray-200 transition-all duration-300 flex flex-col shadow-lg`, children: [_jsxs("div", { className: "p-6 flex items-center justify-between border-b border-gray-200", children: [sidebarOpen && (_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-bold text-blue-600", children: "FieldOps" }), _jsx("p", { className: "text-xs text-gray-500", children: "Construction Ops" })] })), _jsx("button", { onClick: () => setSidebarOpen(!sidebarOpen), className: "p-2 hover:bg-gray-100 rounded-lg transition", children: sidebarOpen ? _jsx(FiX, { className: "w-5 h-5" }) : _jsx(FiMenu, { className: "w-5 h-5" }) })] }), _jsx("nav", { className: "flex-1 p-4 space-y-2", children: navigationItems.map((item) => {
                            const Icon = item.icon;
                            return (_jsxs("button", { onClick: () => setCurrentPage(item.id), className: `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${currentPage === item.id
                                    ? 'bg-blue-100 text-blue-600 font-semibold'
                                    : 'text-gray-700 hover:bg-gray-100'}`, children: [_jsx(Icon, { className: "w-5 h-5 flex-shrink-0" }), sidebarOpen && _jsx("span", { className: "text-sm", children: item.label })] }, item.id));
                        }) }), _jsx("div", { className: "p-4 border-t border-gray-200", children: _jsxs("button", { onClick: logout, className: "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition font-semibold text-sm", children: [_jsx(FiLogOut, { className: "w-5 h-5 flex-shrink-0" }), sidebarOpen && 'Logout'] }) })] }), _jsxs("div", { className: "flex-1 overflow-auto", children: [_jsx("div", { className: "bg-white border-b border-gray-200 px-8 py-6 shadow-sm", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-3xl font-bold text-gray-900", children: "Dashboard" }), _jsxs("p", { className: "text-gray-500 mt-1", children: ["Welcome back, ", user?.firstName, "!"] })] }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "text-right", children: [_jsx("p", { className: "text-sm font-semibold text-gray-900", children: user?.email }), _jsx("p", { className: "text-xs text-gray-500", children: user?.role })] }), _jsx("div", { className: "w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold", children: user?.firstName?.[0] })] })] }) }), _jsxs("div", { className: "p-8", children: [currentPage === 'dashboard' && (_jsxs("div", { className: "space-y-8", children: [_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6", children: dashboardMetrics.map((metric, idx) => (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h3", { className: "text-sm font-semibold text-gray-600", children: metric.label }), _jsx("span", { className: `text-xs font-semibold ${metric.trend === 'up' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'} px-2 py-1 rounded-full`, children: metric.change })] }), _jsx("p", { className: "text-3xl font-bold text-gray-900", children: metric.value }), _jsx("div", { className: "mt-4 h-1 bg-gray-100 rounded-full overflow-hidden", children: _jsx("div", { className: "h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full", style: { width: `${Math.random() * 100}%` } }) })] }, idx))) }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-6", children: [_jsxs("div", { className: "lg:col-span-2 bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsxs("h3", { className: "text-lg font-bold text-gray-900 mb-4 flex items-center gap-2", children: [_jsx(FiClipboard, { className: "text-blue-600" }), " Recent Reports"] }), _jsx("div", { className: "space-y-4", children: [1, 2, 3].map((i) => (_jsxs("div", { className: "flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition cursor-pointer", children: [_jsxs("div", { className: "flex-1", children: [_jsxs("p", { className: "font-semibold text-gray-900", children: ["Daily Report #", i] }), _jsx("p", { className: "text-sm text-gray-500", children: "Project: Downtown Office Building" })] }), _jsx("span", { className: "text-xs font-semibold bg-blue-100 text-blue-700 px-3 py-1 rounded-full", children: "Today" })] }, i))) })] }), _jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsxs("h3", { className: "text-lg font-bold text-gray-900 mb-4 flex items-center gap-2", children: [_jsx(FiAlertTriangle, { className: "text-orange-600" }), " Tasks"] }), _jsxs("div", { className: "space-y-3", children: [_jsx("div", { className: "p-3 bg-red-50 rounded-lg border-l-4 border-red-500", children: _jsx("p", { className: "text-sm font-semibold text-red-900", children: "3 Urgent" }) }), _jsx("div", { className: "p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500", children: _jsx("p", { className: "text-sm font-semibold text-yellow-900", children: "6 In Progress" }) }), _jsx("div", { className: "p-3 bg-green-50 rounded-lg border-l-4 border-green-500", children: _jsx("p", { className: "text-sm font-semibold text-green-900", children: "18 Completed" }) })] })] })] })] })), currentPage === 'projects' && _jsx(ProjectsPage, {}), currentPage === 'inventory' && _jsx(InventoryPage, {}), currentPage === 'equipment' && _jsx(EquipmentPage, {}), currentPage === 'safety' && _jsx(SafetyPage, {}), currentPage === 'documents' && _jsx(DocumentsPage, {}), currentPage === 'time-entries' && _jsx(TimeEntriesPage, {}), currentPage === 'tool-crib' && _jsx(ToolCribPage, {}), currentPage === 'consumables' && _jsx(ConsumablesPage, {}), currentPage === 'audit-trail' && _jsx(AuditTrailPage, {}), currentPage === 'daily-reports' && (_jsxs("div", { className: "space-y-6", children: [error && (_jsx("div", { className: "bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg", children: error })), success && (_jsx("div", { className: "bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg", children: success })), _jsx("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: _jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "flex-1", children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Select Project" }), loadingProjects ? (_jsx("div", { className: "text-gray-500", children: "Loading projects..." })) : (_jsxs("select", { value: selectedProject, onChange: (e) => setSelectedProject(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", children: [_jsx("option", { value: "", children: "Choose a project..." }), projects.map((proj) => (_jsx("option", { value: proj.id, children: proj.name }, proj.id)))] }))] }), _jsx("div", { className: "pt-6", children: _jsxs("button", { onClick: () => setShowNewReportForm(!showNewReportForm), className: "flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition font-semibold", children: [_jsx(FiPlus, {}), " New Report"] }) })] }) }), showNewReportForm && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-orange-200", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-4", children: editingReportId ? 'Edit Daily Report' : 'Create Daily Report' }), _jsxs("form", { onSubmit: handleSaveReport, className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Date *" }), _jsx("input", { type: "date", required: true, value: formData.date, onChange: (e) => setFormData({ ...formData, date: e.target.value }), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Project *" }), _jsxs("select", { value: selectedProject, onChange: (e) => setSelectedProject(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", children: [_jsx("option", { value: "", children: "Choose a project..." }), projects.map((proj) => (_jsx("option", { value: proj.id, children: proj.name }, proj.id)))] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Manpower" }), _jsx("textarea", { value: formData.manpower, onChange: (e) => setFormData({ ...formData, manpower: e.target.value }), placeholder: "Crew, hours, roles, cost codes...", rows: 3, className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Equipment Used" }), _jsx("textarea", { value: formData.equipment, onChange: (e) => setFormData({ ...formData, equipment: e.target.value }), placeholder: "Equipment, hours, locations...", rows: 3, className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] }), _jsxs("div", { className: "border-t border-gray-200 pt-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700", children: "Weather Information" }), _jsxs("button", { type: "button", onClick: handleFetchWeather, disabled: fetchingWeather, className: "flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition text-sm font-semibold disabled:opacity-50", children: [_jsx(FiCloud, { className: "w-4 h-4" }), fetchingWeather ? 'Fetching...' : 'Auto-Fetch'] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsx("div", { children: _jsx("input", { type: "text", value: formData.weather, onChange: (e) => setFormData({ ...formData, weather: e.target.value }), placeholder: "e.g., Sunny, Cloudy", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" }) }), _jsx("div", { children: _jsx("input", { type: "number", value: formData.temperature, onChange: (e) => setFormData({ ...formData, temperature: e.target.value }), placeholder: "Temperature (\u00B0F)", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" }) })] })] }), _jsxs("div", { className: "border-t border-gray-200 pt-4", children: [_jsxs("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: [_jsx(FiUpload, { className: "inline w-4 h-4 mr-1" }), "Attach Photos/Videos"] }), _jsx("input", { type: "file", multiple: true, accept: "image/*,video/*", onChange: (e) => setUploadedFiles(e.target.files), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" }), uploadedFiles && uploadedFiles.length > 0 && (_jsxs("p", { className: "text-sm text-gray-600 mt-2", children: [uploadedFiles.length, " file(s) selected"] }))] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Notes" }), _jsx("textarea", { value: formData.notes, onChange: (e) => setFormData({ ...formData, notes: e.target.value }), placeholder: "Add any notes or observations...", rows: 4, className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] }), _jsxs("div", { className: "flex gap-2 justify-end", children: [_jsx("button", { type: "button", onClick: handleCancelReportEdit, className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold", children: "Cancel" }), _jsx("button", { type: "submit", disabled: submitting, className: "px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold disabled:opacity-50", children: submitting ? 'Saving...' : editingReportId ? 'Save Changes' : 'Create Report' })] })] })] })), selectedProject && (_jsxs("div", { className: "bg-white rounded-xl shadow-md overflow-hidden border border-gray-100", children: [_jsx("div", { className: "p-6 border-b border-gray-100", children: _jsxs("h3", { className: "text-lg font-bold text-gray-900 flex items-center gap-2", children: [_jsx(FiClipboard, { className: "text-blue-600" }), " Daily Reports"] }) }), loadingReports ? (_jsx("div", { className: "p-8 text-center text-gray-500", children: "Loading reports..." })) : dailyReports.length === 0 ? (_jsx("div", { className: "p-8 text-center text-gray-500", children: "No daily reports yet. Create one to get started!" })) : (_jsx("div", { className: "divide-y divide-gray-100", children: dailyReports.map((report) => (_jsxs("div", { className: "p-6 hover:bg-gray-50 transition", children: [_jsxs("div", { className: "flex items-start justify-between mb-2", children: [_jsxs("div", { children: [_jsxs("p", { className: "font-semibold text-gray-900", children: [new Date(report.date).toLocaleDateString('en-US', {
                                                                                    year: 'numeric',
                                                                                    month: 'long',
                                                                                    day: 'numeric',
                                                                                }), report.status && report.status !== 'draft' && (_jsx("span", { className: "ml-2 text-xs font-semibold uppercase px-2 py-1 bg-green-100 text-green-700 rounded", children: report.status }))] }), report.weather && (_jsxs("p", { className: "text-sm text-gray-600 mt-1 flex items-center gap-2", children: [_jsx(FiCloud, { className: "w-4 h-4" }), report.weather, " - ", report.temperature, "\u00B0F"] })), _jsx("p", { className: "text-sm text-gray-600 mt-1", children: report.summary || report.notes || 'No notes' }), (report.sections || []).length > 0 && (_jsx("div", { className: "mt-2 space-y-1 text-xs text-gray-500", children: report.sections
                                                                                .filter((section) => section.title === 'Manpower' || section.title === 'Equipment')
                                                                                .map((section) => (_jsxs("div", { children: [_jsxs("span", { className: "font-semibold text-gray-700", children: [section.title, ":"] }), " ", section.content] }, section.id || section.title))) })), report.media && report.media.length > 0 && (_jsx("div", { className: "mt-2 flex gap-2 flex-wrap", children: report.media.map((media) => (_jsxs("div", { className: "text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded", children: ["\uD83D\uDCF7 ", media.type] }, media.id))) })), report.signedOffAt && (_jsxs("p", { className: "text-xs text-green-600 mt-2", children: ["\u2713 Signed by ", report.signOffBy, " on ", new Date(report.signedOffAt).toLocaleString()] }))] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => handleDownloadPdf(report.id), className: "p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition", title: "Download PDF", children: _jsx(FiDownload, { className: "w-4 h-4" }) }), report.status !== 'submitted' && !report.signedOffAt && (_jsx("button", { onClick: () => {
                                                                                setSigningReportId(report.id);
                                                                                setShowSignatureModal(true);
                                                                            }, className: "p-2 text-green-600 hover:bg-green-50 rounded-lg transition", title: "Sign Off", children: "\u270D\uFE0F" })), _jsx("button", { onClick: () => handleEditReport(report), className: "p-2 text-gray-600 hover:bg-blue-50 rounded-lg transition", title: "Edit", children: _jsx(FiEdit2, { className: "w-4 h-4" }) }), _jsx("button", { onClick: () => handleDeleteReport(report.id), className: "p-2 text-red-600 hover:bg-red-50 rounded-lg transition", title: "Delete", children: _jsx(FiTrash2, { className: "w-4 h-4" }) })] })] }), _jsx("div", { className: "flex items-center gap-2 text-xs text-gray-500 mt-3", children: _jsxs("span", { className: "bg-blue-100 text-blue-700 px-2 py-1 rounded", children: ["By ", report.createdBy?.firstName || 'Unknown'] }) })] }, report.id))) }))] }))] })), showSignatureModal && (_jsx("div", { className: "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50", children: _jsxs("div", { className: "bg-white rounded-xl p-6 max-w-md w-full mx-4", children: [_jsx("h3", { className: "text-xl font-bold text-gray-900 mb-4", children: "Sign Off Report" }), _jsx("p", { className: "text-sm text-gray-600 mb-4", children: "Please sign below to submit this daily report." }), _jsx(SignaturePad, { ref: signatureRef }), _jsxs("div", { className: "flex gap-2 justify-end mt-4", children: [_jsx("button", { onClick: () => {
                                                        setShowSignatureModal(false);
                                                        setSigningReportId(null);
                                                        if (signatureRef.current) {
                                                            signatureRef.current.clear();
                                                        }
                                                    }, className: "px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-semibold", children: "Cancel" }), _jsx("button", { onClick: () => {
                                                        if (signatureRef.current) {
                                                            signatureRef.current.clear();
                                                        }
                                                    }, className: "px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-semibold", children: "Clear" }), _jsx("button", { onClick: handleSignOff, className: "px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold", children: "Sign & Submit" })] })] }) })), currentPage !== 'dashboard' && currentPage !== 'daily-reports' && currentPage !== 'projects' && currentPage !== 'inventory' && currentPage !== 'equipment' && currentPage !== 'safety' && currentPage !== 'documents' && currentPage !== 'time-entries' && currentPage !== 'tool-crib' && currentPage !== 'consumables' && currentPage !== 'audit-trail' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-12 text-center border border-gray-100", children: [_jsx("div", { className: "text-6xl mb-4", children: "\uD83D\uDE80" }), _jsx("h3", { className: "text-2xl font-bold text-gray-900 mb-2", children: "Coming Soon" }), _jsxs("p", { className: "text-gray-600", children: ["The ", navigationItems.find(n => n.id === currentPage)?.label, " page is under development."] })] }))] })] })] }));
}
