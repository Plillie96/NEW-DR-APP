import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { FiBox, FiCheck, FiX, FiAlertCircle, FiRefreshCw, FiMapPin, FiClock } from 'react-icons/fi';
import { BrowserMultiFormatReader } from '@zxing/browser';
export default function ToolCribPage() {
    const [activeTab, setActiveTab] = useState('checkout');
    // Checkout state
    const [badgeQrCode, setBadgeQrCode] = useState('');
    const [toolBarcode, setToolBarcode] = useState('');
    const [jobsite, setJobsite] = useState('');
    const [notes, setNotes] = useState('');
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [checkoutMessage, setCheckoutMessage] = useState({ type: '', text: '' });
    // Check-in state
    const [checkoutId, setCheckoutId] = useState('');
    const [returnCondition, setReturnCondition] = useState('good');
    const [checkinLoading, setCheckinLoading] = useState(false);
    const [checkinMessage, setCheckinMessage] = useState({ type: '', text: '' });
    // Active checkouts
    const [activeCheckouts, setActiveCheckouts] = useState([]);
    const [loadingActive, setLoadingActive] = useState(false);
    // Scanner state
    const [isScanning, setIsScanning] = useState(false);
    const [scanMode, setScanMode] = useState(null);
    const videoRef = useRef(null);
    const scannerRef = useRef(null);
    // Initialize scanner
    useEffect(() => {
        if (!scannerRef.current) {
            scannerRef.current = new BrowserMultiFormatReader();
        }
    }, []);
    // Setup scanner
    useEffect(() => {
        if (!isScanning || !videoRef.current || !scannerRef.current)
            return;
        const startScanning = async () => {
            try {
                const controls = await scannerRef.current.decodeFromVideoDevice(undefined, videoRef.current, (result, _err) => {
                    if (result) {
                        const code = result.getText();
                        if (scanMode === 'badge') {
                            setBadgeQrCode(code);
                            setScanMode(null);
                            setIsScanning(false);
                        }
                        else if (scanMode === 'tool') {
                            setToolBarcode(code);
                            setScanMode(null);
                            setIsScanning(false);
                        }
                    }
                });
                return controls;
            }
            catch (error) {
                console.error('Scanner error:', error);
                setCheckoutMessage({ type: 'error', text: 'Camera access denied' });
            }
        };
        const controlsPromise = startScanning();
        return () => {
            controlsPromise.then(controls => {
                if (controls)
                    controls.stop();
            });
        };
    }, [isScanning, scanMode]);
    // Fetch active checkouts
    const fetchActiveCheckouts = async () => {
        setLoadingActive(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/tool-crib/checkouts/active', {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setActiveCheckouts(data);
            }
        }
        catch (error) {
            console.error('Error fetching checkouts:', error);
        }
        finally {
            setLoadingActive(false);
        }
    };
    useEffect(() => {
        if (activeTab === 'active') {
            fetchActiveCheckouts();
        }
    }, [activeTab]);
    // Handle checkout
    const handleCheckout = async (e) => {
        e.preventDefault();
        if (!badgeQrCode || !toolBarcode) {
            setCheckoutMessage({ type: 'error', text: 'Please scan both badge and tool' });
            return;
        }
        setCheckoutLoading(true);
        setCheckoutMessage({ type: '', text: '' });
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/tool-crib/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    badgeQrCode,
                    toolBarcode,
                    jobsite: jobsite || undefined,
                    notes: notes || undefined,
                }),
            });
            const data = await response.json();
            if (response.ok) {
                setCheckoutMessage({ type: 'success', text: data.message });
                setBadgeQrCode('');
                setToolBarcode('');
                setJobsite('');
                setNotes('');
                setTimeout(() => setCheckoutMessage({ type: '', text: '' }), 4000);
            }
            else {
                setCheckoutMessage({ type: 'error', text: data.message || 'Checkout failed' });
            }
        }
        catch (error) {
            setCheckoutMessage({ type: 'error', text: 'Error during checkout' });
        }
        finally {
            setCheckoutLoading(false);
        }
    };
    // Handle check-in
    const handleCheckin = async (e) => {
        e.preventDefault();
        if (!checkoutId) {
            setCheckinMessage({ type: 'error', text: 'Please select a checkout record' });
            return;
        }
        setCheckinLoading(true);
        setCheckinMessage({ type: '', text: '' });
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/tool-crib/checkin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    checkoutId,
                    returnCondition,
                }),
            });
            const data = await response.json();
            if (response.ok) {
                setCheckinMessage({ type: 'success', text: data.message });
                setCheckoutId('');
                setReturnCondition('good');
                fetchActiveCheckouts();
                setTimeout(() => setCheckinMessage({ type: '', text: '' }), 4000);
            }
            else {
                setCheckinMessage({ type: 'error', text: data.message || 'Check-in failed' });
            }
        }
        catch (error) {
            setCheckinMessage({ type: 'error', text: 'Error during check-in' });
        }
        finally {
            setCheckinLoading(false);
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex gap-2 border-b border-gray-200", children: [_jsxs("button", { onClick: () => setActiveTab('checkout'), className: `px-6 py-3 font-semibold border-b-2 transition ${activeTab === 'checkout'
                            ? 'border-orange-600 text-orange-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: [_jsx(FiBox, { className: "inline mr-2" }), " Check Out Tool"] }), _jsxs("button", { onClick: () => setActiveTab('checkin'), className: `px-6 py-3 font-semibold border-b-2 transition ${activeTab === 'checkin'
                            ? 'border-orange-600 text-orange-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: [_jsx(FiCheck, { className: "inline mr-2" }), " Check In Tool"] }), _jsxs("button", { onClick: () => setActiveTab('active'), className: `px-6 py-3 font-semibold border-b-2 transition ${activeTab === 'active'
                            ? 'border-orange-600 text-orange-600'
                            : 'border-transparent text-gray-600 hover:text-gray-900'}`, children: [_jsx(FiRefreshCw, { className: "inline mr-2" }), " Active Checkouts"] })] }), activeTab === 'checkout' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-6", children: "Scan Badge + Tool" }), checkoutMessage.text && (_jsxs("div", { className: `p-4 rounded-lg mb-6 flex items-center gap-3 ${checkoutMessage.type === 'success'
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'}`, children: [checkoutMessage.type === 'success' ? (_jsx(FiCheck, { className: "w-5 h-5" })) : (_jsx(FiAlertCircle, { className: "w-5 h-5" })), checkoutMessage.text] })), _jsxs("form", { onSubmit: handleCheckout, className: "space-y-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: ["Employee Badge ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("input", { type: "text", value: badgeQrCode, onChange: (e) => setBadgeQrCode(e.target.value), placeholder: "Badge will appear here...", className: "flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", readOnly: true }), _jsxs("button", { type: "button", onClick: () => {
                                                    setScanMode('badge');
                                                    setIsScanning(true);
                                                }, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiBox, { className: "inline mr-2" }), " Scan Badge"] })] })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: ["Tool Barcode ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("input", { type: "text", value: toolBarcode, onChange: (e) => setToolBarcode(e.target.value), placeholder: "Tool barcode will appear here...", className: "flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", readOnly: true }), _jsxs("button", { type: "button", onClick: () => {
                                                    setScanMode('tool');
                                                    setIsScanning(true);
                                                }, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiBox, { className: "inline mr-2" }), " Scan Tool"] })] })] }), isScanning && (_jsxs("div", { className: "border-2 border-blue-400 rounded-lg bg-black p-4", children: [_jsx("video", { ref: videoRef, className: "w-full rounded", style: { maxHeight: '400px' } }), _jsxs("button", { type: "button", onClick: () => setIsScanning(false), className: "mt-2 w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold", children: [_jsx(FiX, { className: "inline mr-2" }), " Stop Camera"] })] })), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: [_jsx(FiMapPin, { className: "inline w-4 h-4 mr-1" }), "Jobsite / Work Areas"] }), _jsx("input", { type: "text", value: jobsite, onChange: (e) => setJobsite(e.target.value), placeholder: "e.g., Downtown Office, Building B Floor 3", className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: "Notes" }), _jsx("textarea", { value: notes, onChange: (e) => setNotes(e.target.value), placeholder: "Optional notes (condition on checkout, assigned purpose, etc)", rows: 3, className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" })] }), _jsx("button", { type: "submit", disabled: checkoutLoading || !badgeQrCode || !toolBarcode, className: "w-full px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold disabled:opacity-50", children: checkoutLoading ? 'Checking Out...' : 'Check Out Tool' })] })] })), activeTab === 'checkin' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900 mb-6", children: "Check In Tool" }), checkinMessage.text && (_jsxs("div", { className: `p-4 rounded-lg mb-6 flex items-center gap-3 ${checkinMessage.type === 'success'
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'}`, children: [checkinMessage.type === 'success' ? (_jsx(FiCheck, { className: "w-5 h-5" })) : (_jsx(FiAlertCircle, { className: "w-5 h-5" })), checkinMessage.text] })), _jsxs("form", { onSubmit: handleCheckin, className: "space-y-4", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: ["Active Checkout ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsxs("select", { value: checkoutId, onChange: (e) => setCheckoutId(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", children: [_jsx("option", { value: "", children: "Select a tool to return..." }), activeCheckouts.map((checkout) => (_jsxs("option", { value: checkout.id, children: [checkout.tool.name, " - Checked out by ", checkout.badge.employee.firstName, " (", new Date(checkout.checkedOutAt).toLocaleString(), ")"] }, checkout.id)))] })] }), checkoutId && (_jsxs(_Fragment, { children: [activeCheckouts.find((c) => c.id === checkoutId) && (_jsx("div", { className: "bg-blue-50 border border-blue-200 rounded-lg p-4", children: (() => {
                                            const co = activeCheckouts.find((c) => c.id === checkoutId);
                                            return (_jsxs("div", { className: "space-y-2 text-sm", children: [_jsxs("p", { children: [_jsx("strong", { children: "Tool:" }), " ", co.tool.name] }), _jsxs("p", { children: [_jsx("strong", { children: "Employee:" }), " ", co.badge.employee.firstName, " ", co.badge.employee.lastName] }), _jsxs("p", { children: [_jsx("strong", { children: "Checked Out:" }), " ", new Date(co.checkedOutAt).toLocaleString()] }), co.jobsite && _jsxs("p", { children: [_jsx("strong", { children: "Jobsite:" }), " ", co.jobsite] }), co.expectedReturnAt && (_jsxs("p", { children: [_jsx("strong", { children: "Expected Return:" }), " ", new Date(co.expectedReturnAt).toLocaleString()] }))] }));
                                        })() })), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-semibold text-gray-700 mb-2", children: ["Tool Condition on Return ", _jsx("span", { className: "text-red-600", children: "*" })] }), _jsxs("select", { value: returnCondition, onChange: (e) => setReturnCondition(e.target.value), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500", children: [_jsx("option", { value: "good", children: "\u2705 Good - No Issues" }), _jsx("option", { value: "damaged", children: "\u26A0\uFE0F Damaged - Minor Damage" }), _jsx("option", { value: "needs-repair", children: "\uD83D\uDD27 Needs Repair" }), _jsx("option", { value: "missing", children: "\u274C Missing/Lost" })] }), returnCondition !== 'good' && (_jsx("p", { className: "text-sm text-red-600 mt-2", children: "\u26A0\uFE0F Issue reported and logged for follow-up" }))] })] })), _jsx("button", { type: "submit", disabled: checkinLoading || !checkoutId, className: "w-full px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold disabled:opacity-50", children: checkinLoading ? 'Checking In...' : 'Check In Tool' })] })] })), activeTab === 'active' && (_jsxs("div", { className: "bg-white rounded-xl shadow-md p-6 border border-gray-100", children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsx("h3", { className: "text-lg font-bold text-gray-900", children: "Tools Currently Out" }), _jsxs("button", { onClick: fetchActiveCheckouts, disabled: loadingActive, className: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold", children: [_jsx(FiRefreshCw, { className: `inline mr-2 ${loadingActive ? 'animate-spin' : ''}` }), "Refresh"] })] }), loadingActive ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "Loading..." })) : activeCheckouts.length === 0 ? (_jsx("div", { className: "text-center text-gray-500 py-8", children: "No tools currently checked out" })) : (_jsx("div", { className: "space-y-3", children: activeCheckouts.map((checkout) => (_jsxs("div", { className: "flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition", children: [_jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "font-semibold text-gray-900", children: checkout.tool.name }), _jsxs("p", { className: "text-sm text-gray-600", children: ["By ", checkout.badge.employee.firstName, " ", checkout.badge.employee.lastName] }), checkout.jobsite && (_jsxs("p", { className: "text-sm text-gray-600 flex items-center gap-1", children: [_jsx(FiMapPin, { className: "w-4 h-4" }), " ", checkout.jobsite] })), _jsxs("p", { className: "text-xs text-gray-500 mt-1", children: [_jsx(FiClock, { className: "inline mr-1 w-3 h-3" }), new Date(checkout.checkedOutAt).toLocaleString()] })] }), _jsx("button", { onClick: () => setCheckoutId(checkout.id), className: `px-4 py-2 rounded-lg transition font-semibold ${checkoutId === checkout.id
                                        ? 'bg-orange-600 text-white'
                                        : 'bg-gray-200 text-gray-900 hover:bg-gray-300'}`, children: "Select" })] }, checkout.id))) }))] }))] }));
}
