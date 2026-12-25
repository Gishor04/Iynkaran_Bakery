import { useEffect, useState } from 'react';
import { X, Usb, CheckCircle2, AlertCircle, Play, Unplug } from 'lucide-react';
import {
  connectCashDrawerPort,
  disconnectCashDrawerPort,
  getAuthorizedDrawerPort,
  getCashDrawerSettings,
  isWebSerialSupported,
  saveCashDrawerSettings,
  sendCashDrawerKick,
} from '../utils/cashDrawer';

export default function CashDrawerModal({ isOpen, onClose }) {
  const [settings, setSettings] = useState(getCashDrawerSettings);
  const [portPaired, setPortPaired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setSettings(getCashDrawerSettings());
    setFeedback(null);
    getAuthorizedDrawerPort()
      .then((port) => setPortPaired(Boolean(port)))
      .catch(() => setPortPaired(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const serialSupported = isWebSerialSupported();

  const updateSetting = (patch) => {
    const next = saveCashDrawerSettings(patch);
    setSettings(next);
  };

  const handleConnectPort = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await connectCashDrawerPort();
      setPortPaired(true);
      setFeedback({
        type: 'success',
        text: 'COM / Serial port connected! Click "Test Open Drawer" to verify.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Could not pair serial port.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleTestKick = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await sendCashDrawerKick(settings);
      if (res.sent) {
        setFeedback({
          type: 'success',
          text: 'Cash Drawer open command sent (ESC/POS pulse).',
        });
      } else {
        setFeedback({
          type: 'error',
          text: 'No COM port connected. Use Windows POS80 Driver step below OR connect a COM port.',
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Failed to send cash drawer command.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    await disconnectCashDrawerPort();
    setPortPaired(false);
    setFeedback({ type: 'success', text: 'Serial port disconnected.' });
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(9, 21, 46, 0.58)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 140,
        padding: '18px',
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          maxWidth: '560px',
          width: '100%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--border)',
            backgroundColor: 'var(--linen-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}>
              Cash Drawer Auto-Open Setup (Xprinter XP-80T)
            </h2>
            <div style={{ fontSize: '0.78rem', color: 'var(--espresso-muted)' }}>
              Pop open the RJ11 cash drawer automatically when printing bills
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            padding: '16px 18px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Method 1: Windows POS80 Driver (Recommended) */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '10px',
              backgroundColor: '#EFF6FF',
              border: '1px solid #BFDBFE',
            }}
          >
            <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#1E3A8A', marginBottom: '6px' }}>
              1. Windows POS80 Printer Driver Setup (Recommended)
            </div>
            <div style={{ fontSize: '0.8rem', color: '#1E293B', lineHeight: 1.55 }}>
              When you click <strong>Print Bill</strong> through Chrome (`POS80 Printer`), Windows controls the XP-80T RJ11 drawer port:
              <ol style={{ margin: '6px 0 0 18px', padding: 0 }}>
                <li>
                  Plug the Cash Drawer cable into the <strong>DK / RJ11</strong> port on the back of your <strong>Xprinter XP-80T</strong> (not the LAN port).
                </li>
                <li>
                  Open Windows <strong>Control Panel / Settings → Printers &amp; scanners → POS80 Printer → Printing preferences</strong> (or <strong>Printer properties → Device Settings</strong>).
                </li>
                <li>
                  Find <strong>Cash Drawer / Cash Select</strong> and select <strong>Open Drawer 1 before printing</strong> (or <strong>After printing</strong>) → <strong>Apply</strong> → <strong>OK</strong>.
                </li>
                <li>
                  Turn the Cash Drawer front key to the vertical/unlocked (neutral) position. Every bill print will now pop the drawer open!
                </li>
              </ol>
            </div>
          </div>

          {/* Method 2: Direct Web Serial ESC/POS (COM / Virtual COM) */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '10px',
              backgroundColor: 'var(--linen-light)',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                2. Direct USB COM / Serial Kick (Optional)
              </div>
              <span className={`badge ${portPaired ? 'badge-success' : 'badge-linen'}`}>
                {portPaired ? 'COM Port Connected' : 'Not Connected'}
              </span>
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--espresso-muted)' }}>
              If your XP-80T or cash drawer trigger appears as a Windows COM port (Virtual COM mode), connect it once here so the browser sends `ESC p` directly when completing or printing bills.
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.autoOpenOnBill}
                onChange={(e) => updateSetting({ autoOpenOnBill: e.target.checked })}
              />
              Auto-open paired drawer on bill complete / print
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <label style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--espresso-muted)', display: 'block', marginBottom: '3px' }}>
                  Baud Rate
                </label>
                <select
                  className="input-field"
                  style={{ padding: '6px 8px', fontSize: '0.82rem' }}
                  value={settings.baudRate}
                  onChange={(e) => updateSetting({ baudRate: Number(e.target.value) })}
                >
                  {[9600, 19200, 38400, 115200].map((rate) => (
                    <option key={rate} value={rate}>
                      {rate} bps
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--espresso-muted)', display: 'block', marginBottom: '3px' }}>
                  RJ11 Pin Mode
                </label>
                <select
                  className="input-field"
                  style={{ padding: '6px 8px', fontSize: '0.82rem' }}
                  value={settings.drawerPin}
                  onChange={(e) => updateSetting({ drawerPin: e.target.value })}
                >
                  <option value="both">Pin 2 &amp; Pin 5 (Recommended)</option>
                  <option value="pin2">Pin 2 Only (m=0)</option>
                  <option value="pin5">Pin 5 Only (m=1)</option>
                </select>
              </div>
            </div>

            {serialSupported ? (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                  disabled={busy}
                  onClick={handleConnectPort}
                >
                  <Usb size={14} /> {portPaired ? 'Change COM Port' : 'Connect COM Port'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                  disabled={busy || !portPaired}
                  onClick={handleTestKick}
                >
                  <Play size={14} /> Test Open Drawer
                </button>
                {portPaired && (
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ padding: '7px 10px', fontSize: '0.82rem', color: 'var(--danger)' }}
                    disabled={busy}
                    onClick={handleDisconnect}
                  >
                    <Unplug size={14} /> Disconnect
                  </button>
                )}
              </div>
            ) : (
              <div style={{ fontSize: '0.78rem', color: 'var(--danger)', fontWeight: 600 }}>
                Web Serial requires Chrome or Edge over HTTPS.
              </div>
            )}

            {feedback && (
              <div
                style={{
                  padding: '8px 10px',
                  borderRadius: '7px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: feedback.type === 'success' ? 'var(--success-bg)' : 'var(--danger-bg)',
                  color: feedback.type === 'success' ? 'var(--success)' : 'var(--danger)',
                }}
              >
                {feedback.type === 'success' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
