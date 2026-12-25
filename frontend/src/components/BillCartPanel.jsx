import { useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  Printer,
  ShoppingBag,
  PauseCircle,
  PlayCircle,
  Banknote,
  Inbox,
} from 'lucide-react';
import { formatCurrency, formatCompactCurrency } from '../utils/formatters';
import { useLanguage } from '../utils/i18n';
import CashDrawerModal from './CashDrawerModal';

export default function BillCartPanel({
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onPauseBill,
  pausedBills = [],
  onResumeBill,
  onDiscardPausedBill,
  cashReceived,
  setCashReceived,
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  submitting,
  onSubmitBill,
}) {
  const { t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const netTotal =
    Math.round(cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
  const hasEnteredCash = cashReceived !== '' && cashReceived !== null && cashReceived !== undefined;
  const parsedCash = hasEnteredCash ? Number(cashReceived) || 0 : 0;
  const effectiveCash = hasEnteredCash ? parsedCash : netTotal;
  const isCashShort = cart.length > 0 && hasEnteredCash && parsedCash < netTotal;
  const shortBy = isCashShort ? Math.round((netTotal - parsedCash) * 100) / 100 : 0;
  const balance = cart.length > 0 ? Math.max(0, Math.round((effectiveCash - netTotal) * 100) / 100) : 0;

  return (
    <div
      className="card bill-panel-sticky"
      style={{
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '9px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShoppingBag size={18} color="var(--caramel)" />
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
            {t('customerBill')}
          </h2>
          {pausedBills.length > 0 && (
            <span className="badge badge-gold">{pausedBills.length} {t('pausedLabel')}</span>
          )}
        </div>
        {cart.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              className="btn-burgundy"
              style={{ padding: '5px 10px', fontSize: '0.76rem' }}
              onClick={onPauseBill}
              title="Pause this customer's bill and serve next customer"
            >
              <PauseCircle size={14} /> {t('pauseAndNext')}
            </button>
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '4px 9px', fontSize: '0.76rem' }}
              onClick={onClearCart}
            >
              {t('clear')}
            </button>
          </div>
        )}
      </div>

      {/* Customer Details */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', flexShrink: 0 }}>
        <input
          type="text"
          className="input-field"
          style={{ padding: '7px 10px', fontSize: '0.86rem' }}
          placeholder={t('customerNamePlaceholder')}
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
        />
        <input
          type="text"
          className="input-field"
          style={{ padding: '7px 10px', fontSize: '0.86rem' }}
          placeholder={t('customerPhonePlaceholder')}
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
        />
      </div>

      {/* Scrollable Cart Items inside fixed Bill Panel */}
      <div
        style={{
          flex: 1,
          minHeight: '90px',
          maxHeight: '220px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '7px',
        }}
      >
        {cart.length === 0 ? (
          <div
            className="section-linen"
            style={{
              padding: '20px 14px',
              textAlign: 'center',
              color: 'var(--espresso-muted)',
              fontSize: '0.86rem',
            }}
          >
            <strong>{t('readyNextCustomer')}</strong>
            <div style={{ fontSize: '0.78rem', marginTop: '3px' }}>
              {t('clickItemsHint')}
            </div>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item._id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                padding: '8px 10px',
                borderRadius: '8px',
                backgroundColor: 'var(--linen-light)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: '0.86rem',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {item.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--espresso-muted)' }}>
                  Rs. {item.price} × {item.quantity} ={' '}
                  <strong style={{ color: 'var(--espresso)' }}>
                    Rs. {(item.price * item.quantity).toFixed(2)}
                  </strong>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '4px 6px' }}
                  onClick={() => onUpdateQty(item._id, item.quantity - 1)}
                >
                  <Minus size={13} />
                </button>
                <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: 700, fontSize: '0.88rem' }}>
                  {item.quantity}
                </span>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '4px 6px' }}
                  onClick={() => onUpdateQty(item._id, item.quantity + 1)}
                >
                  <Plus size={13} />
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ padding: '4px 6px', color: 'var(--danger)' }}
                  onClick={() => onRemoveItem(item._id)}
                  title="Remove item"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Paused Bills Quick-Resume List right inside Customer Bill Panel */}
      {pausedBills.length > 0 && (
        <div
          style={{
            border: '1px solid var(--caramel)',
            backgroundColor: 'var(--linen-light)',
            borderRadius: '10px',
            padding: '8px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--burgundy)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <PauseCircle size={14} color="var(--caramel-hover)" />
            <span>Paused Bills ({pausedBills.length}) — Click Resume to continue</span>
          </div>
          <div style={{ maxHeight: '110px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {pausedBills.map((held) => (
              <div
                key={held.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '6px 8px',
                  borderRadius: '7px',
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {held.label}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--espresso-muted)' }}>
                    {held.itemCount} items • {formatCompactCurrency(held.subtotal)} • {held.pausedAt}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                    onClick={() => onResumeBill(held.id)}
                  >
                    <PlayCircle size={13} /> {t('resume')}
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ padding: '4px 6px', color: 'var(--danger)' }}
                    onClick={() => onDiscardPausedBill(held.id)}
                    title="Discard paused bill"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cash-Only Payment Section */}
      <div
        style={{
          borderTop: '1px solid var(--border)',
          paddingTop: '9px',
          display: 'flex',
          flexDirection: 'column',
          gap: '7px',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--espresso-muted)' }}>
            {t('cashReceivedLabel')}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: '2px 7px', fontSize: '0.7rem', border: '1px solid var(--border)' }}
              onClick={() => setDrawerOpen(true)}
              title="Cash Drawer Setup & Test"
            >
              <Inbox size={11} /> Drawer
            </button>
            <span className="badge badge-success" style={{ fontSize: '0.72rem' }}>
              <Banknote size={12} /> {t('cashOnly')}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <input
            type="number"
            min="0"
            className="input-field"
            style={{ padding: '8px 10px', fontWeight: 700, fontSize: '0.96rem' }}
            placeholder={`${t('exact')} (${netTotal})`}
            value={cashReceived}
            onChange={(e) => setCashReceived(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '5px 8px', fontSize: '0.73rem', fontWeight: 700 }}
              onClick={() => setCashReceived(netTotal > 0 ? String(netTotal) : '')}
            >
              {t('exact')}
            </button>
            {[100, 200, 500, 1000, 2000, 5000].map((note) => (
              <button
                key={note}
                type="button"
                className="btn-secondary"
                style={{ padding: '5px 8px', fontSize: '0.73rem', fontWeight: 700 }}
                onClick={() => setCashReceived(String(note))}
              >
                {note}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Totals, Cash Given & Balance / Change */}
      <div
        className="section-linen"
        style={{
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '1.12rem',
            fontWeight: 700,
          }}
        >
          <span>{t('netTotal')}</span>
          <span style={{ color: 'var(--burgundy)' }}>{formatCurrency(netTotal)}</span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.88rem',
            color: 'var(--espresso)',
            borderTop: '1px solid var(--border)',
            paddingTop: '6px',
          }}
        >
          <span style={{ fontWeight: 600 }}>{t('cashGivenSummary')}</span>
          <strong style={{ fontWeight: 700 }}>
            {hasEnteredCash
              ? formatCurrency(parsedCash)
              : `${t('exact')} (${formatCurrency(netTotal)})`}
          </strong>
        </div>

        {isCashShort ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.9rem',
              padding: '6px 8px',
              borderRadius: '7px',
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger)',
              fontWeight: 700,
            }}
          >
            <span>{t('shortAmount')}</span>
            <span>{formatCurrency(shortBy)}</span>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.96rem',
              padding: '6px 8px',
              borderRadius: '7px',
              backgroundColor: balance > 0 ? 'var(--success-bg)' : 'var(--surface)',
              border: `1px solid ${balance > 0 ? 'rgba(22, 163, 74, 0.35)' : 'var(--border)'}`,
              color: balance > 0 ? '#15803D' : 'var(--espresso)',
              fontWeight: 800,
            }}
          >
            <span>{t('balanceChange')}</span>
            <span style={{ fontSize: '1.04rem' }}>{formatCurrency(balance)}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', flexShrink: 0 }}>
        <button
          type="button"
          className="btn-primary"
          style={{ width: '100%', padding: '11px' }}
          disabled={cart.length === 0 || submitting || isCashShort}
          onClick={onSubmitBill}
        >
          <Printer size={17} />
          {submitting ? t('savingBill') : t('completePrintBill')}
        </button>

        {cart.length > 0 && (
          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%', padding: '8px', fontSize: '0.84rem' }}
            disabled={submitting}
            onClick={onPauseBill}
          >
            <PauseCircle size={15} />
            {t('pauseBillFull')}
          </button>
        )}
      </div>
      <CashDrawerModal isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
