import { useRef, useState } from 'react';
import { Printer, Download, Copy, Check, ArrowRight, X, Inbox } from 'lucide-react';
import {
  BAKERY_INFO,
  formatDateTime,
} from '../utils/formatters';
import {
  THERMAL_RECEIPT_CSS,
  buildDotMatrixReceiptText,
  downloadDotMatrixTextFile,
  moneyNum,
  printThermalReceipt,
} from '../utils/dotMatrixPrint';
import { autoKickCashDrawer } from '../utils/cashDrawer';
import CashDrawerModal from './CashDrawerModal';

export default function DotMatrixReceiptModal({ bill, onClose }) {
  const [copied, setCopied] = useState(false);
  const [drawerModalOpen, setDrawerModalOpen] = useState(false);
  const receiptRef = useRef(null);

  if (!bill) return null;

  const rawReceiptText = buildDotMatrixReceiptText(bill, { includeFooter: true });
  const hasDiscount = Number(bill.discountAmount) > 0;
  const cashPaid = Number(bill.cashReceived) > 0 ? Number(bill.cashReceived) : Number(bill.netTotal) || 0;
  const balanceAmount = Number(bill.balance) || 0;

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
    autoKickCashDrawer(bill?._id || bill?.invoiceNumber);
    printThermalReceipt(bill, receiptRef.current);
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
      <style>{THERMAL_RECEIPT_CSS}</style>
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
              High-contrast 80mm thermal receipt formatted for Xprinter XP-80T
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
              80mm Thermal Roll
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '7px 10px', fontSize: '0.8rem' }}
              onClick={() => setDrawerModalOpen(true)}
              title="Configure / Test Cash Drawer"
            >
              <Inbox size={14} />
              Drawer
            </button>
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
          XP-80T Print Tip: Under Chrome <strong>More settings</strong>, select Paper size <strong>80(72.1) x 297 mm</strong> (not 3276 mm) and Margins: <strong>None</strong>.
        </div>

        {/* Printable 80mm High-Contrast Thermal Receipt Area */}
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
              <div id="thermal-receipt-sheet" ref={receiptRef} className="receipt-sheet">
                {/* Pure Black-on-White Crisp Thermal Brand Header */}
                <div className="receipt-brand-box">
                  <div className="receipt-brand-top">
                    <svg
                      className="receipt-crest-svg"
                      viewBox="0 0 64 64"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <circle cx="32" cy="32" r="29" fill="#ffffff" stroke="#000000" strokeWidth="3.5" />
                      <circle cx="32" cy="32" r="24" fill="none" stroke="#000000" strokeWidth="1.5" />
                      <path
                        d="M20 42 C20 31, 25 25, 32 25 C39 25, 44 31, 44 42 Z"
                        fill="#000000"
                      />
                      <rect x="16" y="42" width="32" height="5" rx="2" fill="#000000" />
                      <path
                        d="M24 23 L26 15 L32 20 L38 15 L40 23 Z"
                        fill="#000000"
                      />
                      <circle cx="32" cy="12" r="2.6" fill="#000000" />
                      <path
                        d="M27 33 L32 29 L37 33 M29 38 L35 38"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <div className="receipt-brand-titles">
                      <div className="receipt-tamil-title">{BAKERY_INFO.tamilName}</div>
                      <div className="receipt-english-title">{BAKERY_INFO.englishName}</div>
                    </div>
                  </div>
                  <div className="receipt-address">{BAKERY_INFO.englishAddress}</div>
                  <div className="receipt-phones">Tel: {BAKERY_INFO.phone}</div>
                  <div className="receipt-reg">Reg. No: {BAKERY_INFO.regNo}</div>
                </div>

                {/* Bill Metadata */}
                <div className="receipt-meta">
                  <div className="receipt-meta-row">
                    <span className="receipt-meta-label">Bill No:</span>
                    <span className="receipt-meta-val">{bill.invoiceNumber}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="receipt-meta-label">Date:</span>
                    <span className="receipt-meta-val">{formatDateTime(bill.billedAt)}</span>
                  </div>
                  <div className="receipt-meta-row">
                    <span className="receipt-meta-label">Customer:</span>
                    <span className="receipt-meta-val">{bill.customerName || 'Walk-in'}</span>
                  </div>
                  {bill.customerPhone && (
                    <div className="receipt-meta-row">
                      <span className="receipt-meta-label">Phone:</span>
                      <span className="receipt-meta-val">{bill.customerPhone}</span>
                    </div>
                  )}
                  <div className="receipt-meta-row">
                    <span className="receipt-meta-label">Counter: {bill.cashierName || 'Counter 01'}</span>
                    <span className="receipt-meta-val">Pay: {bill.paymentMethod || 'Cash'}</span>
                  </div>
                </div>

                {/* Items Table */}
                <table className="receipt-items-table">
                  <thead>
                    <tr>
                      <th>ITEM</th>
                      <th className="num">QTY</th>
                      <th className="num">RATE</th>
                      <th className="num">AMT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(bill.items || []).map((item, idx) => (
                      <tr key={`${item.productId || item.name}-${idx}`}>
                        <td className="receipt-item-name">{item.name}</td>
                        <td className="num">{item.quantity}</td>
                        <td className="num">{moneyNum(item.unitPrice)}</td>
                        <td className="num">{moneyNum(item.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals, Cash Received & Balance / Change */}
                <div className="receipt-summary">
                  {hasDiscount && (
                    <>
                      <div className="receipt-sum-row">
                        <span>Subtotal (LKR)</span>
                        <span>Rs. {moneyNum(bill.subtotal)}</span>
                      </div>
                      <div className="receipt-sum-row">
                        <span>Discount</span>
                        <span>-Rs. {moneyNum(bill.discountAmount)}</span>
                      </div>
                    </>
                  )}

                  <div className="receipt-grand-total">
                    <span>TOTAL (LKR)</span>
                    <span>Rs. {moneyNum(bill.netTotal)}</span>
                  </div>

                  <div className="receipt-cash-box">
                    <div className="receipt-cash-row">
                      <span>Cash Received</span>
                      <span>Rs. {moneyNum(cashPaid)}</span>
                    </div>
                    <div className="receipt-change-row">
                      <span>Balance / Change</span>
                      <span>Rs. {moneyNum(balanceAmount)}</span>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="receipt-footer">
                  <div>Thank You for Visiting Inkaran Bakery!</div>
                  <div>Freshly Baked Daily - Come Again!</div>
                </div>
                <div className="receipt-powered-by">POWERED BY AVENTRIX SOLUTIONS</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <CashDrawerModal isOpen={drawerModalOpen} onClose={() => setDrawerModalOpen(false)} />
    </div>
  );
}
