import { useState, useEffect, useRef } from 'react';
import { FiBox, FiCheck, FiX, FiAlertCircle, FiRefreshCw, FiMapPin, FiClock } from 'react-icons/fi';
import { BrowserMultiFormatReader } from '@zxing/browser';

export default function ToolCribPage() {
  const [activeTab, setActiveTab] = useState<'checkout' | 'checkin' | 'active'>('checkout');
  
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
  const [activeCheckouts, setActiveCheckouts] = useState<any[]>([]);
  const [loadingActive, setLoadingActive] = useState(false);

  // Scanner state
  const [isScanning, setIsScanning] = useState(false);
  const [scanMode, setScanMode] = useState<'badge' | 'tool' | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<BrowserMultiFormatReader | null>(null);

  // Initialize scanner
  useEffect(() => {
    if (!scannerRef.current) {
      scannerRef.current = new BrowserMultiFormatReader();
    }
  }, []);

  // Setup scanner
  useEffect(() => {
    if (!isScanning || !videoRef.current || !scannerRef.current) return;

    const startScanning = async () => {
      try {
        const controls = await scannerRef.current!.decodeFromVideoDevice(
          undefined,
          videoRef.current!,
          (result, _err) => {
            if (result) {
              const code = result.getText();
              if (scanMode === 'badge') {
                setBadgeQrCode(code);
                setScanMode(null);
                setIsScanning(false);
              } else if (scanMode === 'tool') {
                setToolBarcode(code);
                setScanMode(null);
                setIsScanning(false);
              }
            }
          },
        );
        return controls;
      } catch (error) {
        console.error('Scanner error:', error);
        setCheckoutMessage({ type: 'error', text: 'Camera access denied' });
      }
    };

    const controlsPromise = startScanning();
    return () => {
      controlsPromise.then(controls => {
        if (controls) controls.stop();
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
    } catch (error) {
      console.error('Error fetching checkouts:', error);
    } finally {
      setLoadingActive(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'active') {
      fetchActiveCheckouts();
    }
  }, [activeTab]);

  // Handle checkout
  const handleCheckout = async (e: React.FormEvent) => {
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
      } else {
        setCheckoutMessage({ type: 'error', text: data.message || 'Checkout failed' });
      }
    } catch (error) {
      setCheckoutMessage({ type: 'error', text: 'Error during checkout' });
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Handle check-in
  const handleCheckin = async (e: React.FormEvent) => {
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
      } else {
        setCheckinMessage({ type: 'error', text: data.message || 'Check-in failed' });
      }
    } catch (error) {
      setCheckinMessage({ type: 'error', text: 'Error during check-in' });
    } finally {
      setCheckinLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('checkout')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${
            activeTab === 'checkout'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiBox className="inline mr-2" /> Check Out Tool
        </button>
        <button
          onClick={() => setActiveTab('checkin')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${
            activeTab === 'checkin'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiCheck className="inline mr-2" /> Check In Tool
        </button>
        <button
          onClick={() => setActiveTab('active')}
          className={`px-6 py-3 font-semibold border-b-2 transition ${
            activeTab === 'active'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <FiRefreshCw className="inline mr-2" /> Active Checkouts
        </button>
      </div>

      {/* CHECK OUT TAB */}
      {activeTab === 'checkout' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Scan Badge + Tool</h3>

          {checkoutMessage.text && (
            <div
              className={`p-4 rounded-lg mb-6 flex items-center gap-3 ${
                checkoutMessage.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {checkoutMessage.type === 'success' ? (
                <FiCheck className="w-5 h-5" />
              ) : (
                <FiAlertCircle className="w-5 h-5" />
              )}
              {checkoutMessage.text}
            </div>
          )}

          <form onSubmit={handleCheckout} className="space-y-4">
            {/* Badge Scanner */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Employee Badge <span className="text-red-600">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={badgeQrCode}
                  onChange={(e) => setBadgeQrCode(e.target.value)}
                  placeholder="Badge will appear here..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  readOnly
                />
                <button
                  type="button"
                  onClick={() => {
                    setScanMode('badge');
                    setIsScanning(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
                >
                  <FiBox className="inline mr-2" /> Scan Badge
                </button>
              </div>
            </div>

            {/* Tool Scanner */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Tool Barcode <span className="text-red-600">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={toolBarcode}
                  onChange={(e) => setToolBarcode(e.target.value)}
                  placeholder="Tool barcode will appear here..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  readOnly
                />
                <button
                  type="button"
                  onClick={() => {
                    setScanMode('tool');
                    setIsScanning(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
                >
                  <FiBox className="inline mr-2" /> Scan Tool
                </button>
              </div>
            </div>

            {/* Scanner Preview */}
            {isScanning && (
              <div className="border-2 border-blue-400 rounded-lg bg-black p-4">
                <video
                  ref={videoRef}
                  className="w-full rounded"
                  style={{ maxHeight: '400px' }}
                />
                <button
                  type="button"
                  onClick={() => setIsScanning(false)}
                  className="mt-2 w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold"
                >
                  <FiX className="inline mr-2" /> Stop Camera
                </button>
              </div>
            )}

            {/* Jobsite */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FiMapPin className="inline w-4 h-4 mr-1" />
                Jobsite / Work Areas
              </label>
              <input
                type="text"
                value={jobsite}
                onChange={(e) => setJobsite(e.target.value)}
                placeholder="e.g., Downtown Office, Building B Floor 3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes (condition on checkout, assigned purpose, etc)"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <button
              type="submit"
              disabled={checkoutLoading || !badgeQrCode || !toolBarcode}
              className="w-full px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold disabled:opacity-50"
            >
              {checkoutLoading ? 'Checking Out...' : 'Check Out Tool'}
            </button>
          </form>
        </div>
      )}

      {/* CHECK IN TAB */}
      {activeTab === 'checkin' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Check In Tool</h3>

          {checkinMessage.text && (
            <div
              className={`p-4 rounded-lg mb-6 flex items-center gap-3 ${
                checkinMessage.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {checkinMessage.type === 'success' ? (
                <FiCheck className="w-5 h-5" />
              ) : (
                <FiAlertCircle className="w-5 h-5" />
              )}
              {checkinMessage.text}
            </div>
          )}

          <form onSubmit={handleCheckin} className="space-y-4">
            {/* Select Active Checkout */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Active Checkout <span className="text-red-600">*</span>
              </label>
              <select
                value={checkoutId}
                onChange={(e) => setCheckoutId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Select a tool to return...</option>
                {activeCheckouts.map((checkout) => (
                  <option key={checkout.id} value={checkout.id}>
                    {checkout.tool.name} - Checked out by {checkout.badge.employee.firstName} (
                    {new Date(checkout.checkedOutAt).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            {checkoutId && (
              <>
                {/* Checkout Details */}
                {activeCheckouts.find((c) => c.id === checkoutId) && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    {(() => {
                      const co = activeCheckouts.find((c) => c.id === checkoutId);
                      return (
                        <div className="space-y-2 text-sm">
                          <p><strong>Tool:</strong> {co.tool.name}</p>
                          <p><strong>Employee:</strong> {co.badge.employee.firstName} {co.badge.employee.lastName}</p>
                          <p><strong>Checked Out:</strong> {new Date(co.checkedOutAt).toLocaleString()}</p>
                          {co.jobsite && <p><strong>Jobsite:</strong> {co.jobsite}</p>}
                          {co.expectedReturnAt && (
                            <p><strong>Expected Return:</strong> {new Date(co.expectedReturnAt).toLocaleString()}</p>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Return Condition */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tool Condition on Return <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={returnCondition}
                    onChange={(e) => setReturnCondition(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="good">✅ Good - No Issues</option>
                    <option value="damaged">⚠️ Damaged - Minor Damage</option>
                    <option value="needs-repair">🔧 Needs Repair</option>
                    <option value="missing">❌ Missing/Lost</option>
                  </select>

                  {returnCondition !== 'good' && (
                    <p className="text-sm text-red-600 mt-2">
                      ⚠️ Issue reported and logged for follow-up
                    </p>
                  )}
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={checkinLoading || !checkoutId}
              className="w-full px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-semibold disabled:opacity-50"
            >
              {checkinLoading ? 'Checking In...' : 'Check In Tool'}
            </button>
          </form>
        </div>
      )}

      {/* ACTIVE CHECKOUTS TAB */}
      {activeTab === 'active' && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Tools Currently Out</h3>
            <button
              onClick={fetchActiveCheckouts}
              disabled={loadingActive}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              <FiRefreshCw className={`inline mr-2 ${loadingActive ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {loadingActive ? (
            <div className="text-center text-gray-500 py-8">Loading...</div>
          ) : activeCheckouts.length === 0 ? (
            <div className="text-center text-gray-500 py-8">No tools currently checked out</div>
          ) : (
            <div className="space-y-3">
              {activeCheckouts.map((checkout) => (
                <div
                  key={checkout.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{checkout.tool.name}</p>
                    <p className="text-sm text-gray-600">
                      By {checkout.badge.employee.firstName} {checkout.badge.employee.lastName}
                    </p>
                    {checkout.jobsite && (
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <FiMapPin className="w-4 h-4" /> {checkout.jobsite}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      <FiClock className="inline mr-1 w-3 h-3" />
                      {new Date(checkout.checkedOutAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => setCheckoutId(checkout.id)}
                    className={`px-4 py-2 rounded-lg transition font-semibold ${
                      checkoutId === checkout.id
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                    }`}
                  >
                    Select
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
