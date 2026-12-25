import { useState } from 'react';
import { Printer, Download, Copy, Check, ArrowRight, X } from 'lucide-react';
import {
  buildDotMatrixReceiptText,
  downloadDotMatrixTextFile,
  printThermalReceipt,
} from '../utils/dotMatrixPrint';

export default function DotMatrixReceiptModal({ bill, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!bill) return null;

  const receiptText = buildDotMatrixReceiptText(bill, { includeFooter: false });
  const rawReceiptText = buildDotMatrixReceiptText(bill, { includeFooter: true });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawReceiptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handlePrint = () => {
    printThermalReceipt(bill);
  };

  return (
    <div
      className="receipt-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(9, 21, 46, 0.58)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 120,
        padding: '18px',
      }}
      onClick={onClose}
    >
      <div
        className="card receipt-modal-card"
        style={{
          maxWidth: '520px',
          width: '100%',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Controls */}
        <div
          className="no-print"
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--border)',
            backgroundColor: 'var(--linen-light)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.12rem', lineHeight: 1.25 }}>
              Bill Receipt Preview — {bill.invoiceNumber}
            </h2>
            <div style={{ fontSize: '0.78rem', color: 'var(--espresso-muted)', marginTop: '2px' }}>
              76mm thermal receipt layout formatted for Xprinter XP-80T
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <button type="button" className="btn-burgundy" onClick={onClose}>
              Next Customer Bill <ArrowRight size={15} />
            </button>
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
        </div>

        {/* Paper Format Toolbar */}
        <div
          className="no-print"
          style={{
            padding: '10px 18px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>Paper Width:</span>
            <span
              className="btn-primary"
              style={{ padding: '6px 12px', fontSize: '0.8rem', cursor: 'default' }}
            >
              76mm Roll (42 Col)
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '7px 12px', fontSize: '0.82rem' }}
              onClick={handleCopy}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy Raw'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '7px 12px', fontSize: '0.82rem' }}
              onClick={() => downloadDotMatrixTextFile(bill)}
            >
              <Download size={14} />
              .TXT
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ padding: '7px 14px', fontSize: '0.84rem' }}
              onClick={handlePrint}
            >
              <Printer size={15} />
              Print Bill
            </button>
          </div>
        </div>

        {/* Xprinter XP-80T Driver Tip */}
        <div
          className="no-print"
          style={{
            padding: '7px 18px',
            backgroundColor: '#FEF3C7',
            borderBottom: '1px solid var(--border)',
            fontSize: '0.75rem',
            color: '#92400E',
            fontWeight: 600,
          }}
        >
          XP-80T Print Tip: If Chrome preview looks thin/tall, click <strong>More settings</strong> → Paper size → choose <strong>80(72.1) x 297 mm</strong> (not 3276 mm) and Margins: <strong>None</strong>.
        </div>

        {/* Printable 76mm Thermal Receipt Area */}
        <div
          className="receipt-scroll-area"
          style={{
            padding: '20px',
            overflowY: 'auto',
            backgroundColor: 'var(--ivory)',
          }}
        >
          <div id="dot-matrix-print-root">
            <div className="dot-matrix-paper roll-42">
              <div className="bill-logo-header">
                <img
                  src="/images/bakery-banner.jpg"
                  alt="Inkaran Bakery Logo"
                  className="bill-logo-img"
                />
              </div>
              <pre className="dot-matrix-pre">{receiptText}</pre>
              <div className="bill-powered-by">POWERED BY AVENTRIX SOLUTIONS</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
