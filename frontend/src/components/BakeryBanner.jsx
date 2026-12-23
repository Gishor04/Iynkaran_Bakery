import { X } from 'lucide-react';
import { BAKERY_INFO } from '../utils/formatters';

export default function BakeryBanner({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(9, 21, 46, 0.56)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{ maxWidth: '880px', width: '100%', padding: '20px', overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
          }}
        >
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
              {BAKERY_INFO.tamilName} — {BAKERY_INFO.englishName}
            </h2>
            <div style={{ fontSize: '0.84rem', color: 'var(--espresso-muted)' }}>
              Reg. No: {BAKERY_INFO.regNo} • {BAKERY_INFO.tamilAddress} • Tel: {BAKERY_INFO.phone}
            </div>
          </div>
          <button type="button" className="btn-ghost" onClick={onClose}>
            <X size={18} /> Close
          </button>
        </div>

        <img
          src="/images/bakery-banner.jpg"
          alt="Inkaran Bakery Banner"
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: '10px',
            border: '1px solid var(--border)',
            display: 'block',
          }}
        />
      </div>
    </div>
  );
}
