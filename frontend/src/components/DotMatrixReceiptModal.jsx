import { useState } from 'react';
import { Printer, Download, Copy, Check, X, ArrowRight } from 'lucide-react';
import {
  buildDotMatrixReceiptText,
  downloadDotMatrixTextFile,
} from '../utils/dotMatrixPrint';

export default function DotMatrixReceiptModal({ bill, onClose }) {
  const [mode, setMode] = useState('42'); // '42' (76mm roll) or '80' (80-col tractor feed)
  const [copied, setCopied] = useState(false);

  if (!bill) return null;

  const receiptText = buildDotMatrixReceiptText(bill, mode);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receiptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handlePrint = () => {
    window.print();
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
        zIndex: 120,
        padding: '18px',
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          maxWidth: '760px',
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
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--border)',
            backgroundColor: 'var(--linen-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
              Dot-Matrix Bill Preview — {bill.invoiceNumber}
            </h2>
            <div style={{ fontSize: '0.78rem', color: 'var(--espresso-muted)' }}>
              Monospace solid-ink layout for Epson TM-U220 / LX-310 / LQ-310 dot-matrix printers
            </div>
          </div>

          <button type="button" className="btn-burgundy" onClick={onClose}>
            Next Customer Bill <ArrowRight size={15} />
          </button>
        </div>

        {/* Paper Format Toolbar */}
        <div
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
            <button
              type="button"
              className={mode === '42' ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => setMode('42')}
            >
              76mm Roll (42 Col)
            </button>
            <button
              type="button"
              className={mode === '80' ? 'btn-primary' : 'btn-secondary'}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => setMode('80')}
            >
              Tractor Feed (80 Col)
            </button>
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
              onClick={() => downloadDotMatrixTextFile(bill, mode)}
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

        {/* Printable Dot-Matrix Paper Area */}
        <div
          style={{
            padding: '20px',
            overflowY: 'auto',
            backgroundColor: 'var(--ivory)',
          }}
        >
          <div id="dot-matrix-print-root">
            <div className={`dot-matrix-paper ${mode === '80' ? 'tractor-80' : 'roll-42'}`}>
              <div className="bill-logo-header">
                <img
                  src="/images/bakery-banner.jpg"
                  alt="Inkaran Bakery Logo"
                  className="bill-logo-img"
                />
              </div>
              <pre className="dot-matrix-pre">{receiptText}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
