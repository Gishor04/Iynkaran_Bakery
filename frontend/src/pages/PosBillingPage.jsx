import { useEffect, useMemo, useState } from 'react';
import { Search, CheckCircle2, Printer } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import BillCartPanel from '../components/BillCartPanel';
import { api } from '../services/api';
import { useLanguage } from '../utils/i18n';
import { autoKickCashDrawer } from '../utils/cashDrawer';

const CATEGORIES = [
  'All',
  'Bread & Buns',
  'Pastries & Savories',
  'Cakes',
  'Cookies & Biscuits',
  'Beverages',
];

const PAUSED_BILLS_KEY = 'inkaran_bakery_paused_bills';

function loadPausedBills() {
  try {
    const raw = localStorage.getItem(PAUSED_BILLS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function PosBillingPage({ products, onBillCreated, onShowReceipt }) {
  const { t, tCategory } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [cashReceived, setCashReceived] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pausedBills, setPausedBills] = useState(loadPausedBills);
  const [lastCompletedBill, setLastCompletedBill] = useState(null);
  const [statusNotice, setStatusNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(PAUSED_BILLS_KEY, JSON.stringify(pausedBills));
    } catch {
      // Ignore storage quota errors
    }
  }, [pausedBills]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.tamilName && p.tamilName.toLowerCase().includes(q)) ||
        p.sku.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [products, selectedCategory, search]);

  const cartQtyMap = useMemo(() => {
    const map = {};
    cart.forEach((item) => {
      map[item._id] = item.quantity;
    });
    return map;
  }, [cart]);

  const handleAddToCart = (product) => {
    setErrorMsg('');
    setStatusNotice('');
    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateQty = (id, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item._id !== id));
      return;
    }
    const prod = products.find((p) => p._id === id);
    const cappedQty = prod ? Math.min(nextQty, prod.stock) : nextQty;
    setCart((prev) =>
      prev.map((item) => (item._id === id ? { ...item, quantity: cappedQty } : item))
    );
  };

  const handleRemoveItem = (id) => {
    setCart((prev) => prev.filter((item) => item._id !== id));
  };

  const handleClearCart = () => {
    setCart([]);
    setCashReceived('');
    setCustomerName('');
    setCustomerPhone('');
    setErrorMsg('');
  };

  const createPausedSnapshot = () => {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const cleanName = customerName.trim();
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: cleanName || `Held Bill #${pausedBills.length + 1}`,
      cart,
      cashReceived,
      customerName,
      customerPhone,
      itemCount,
      subtotal,
      pausedAt: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  };

  const handlePauseBill = () => {
    if (cart.length === 0) return;
    const snapshot = createPausedSnapshot();
    setPausedBills((prev) => [snapshot, ...prev]);
    handleClearCart();
    setStatusNotice(`Paused "${snapshot.label}". Counter is ready for the next customer.`);
  };

  const handleResumeBill = (pausedId) => {
    const target = pausedBills.find((b) => b.id === pausedId);
    if (!target) return;

    const swapSnapshot = cart.length > 0 ? createPausedSnapshot() : null;

    setPausedBills((prev) => {
      const remaining = prev.filter((b) => b.id !== pausedId);
      return swapSnapshot ? [swapSnapshot, ...remaining] : remaining;
    });

    const productMap = new Map(products.map((p) => [p._id, p]));
    const restoredCart = (target.cart || []).map((item) => {
      const fresh = productMap.get(item._id);
      if (!fresh) return item;
      return {
        ...fresh,
        quantity: Math.max(1, Math.min(item.quantity, fresh.stock || item.quantity)),
      };
    });

    setCart(restoredCart);
    setCashReceived(target.cashReceived || '');
    setCustomerName(target.customerName || '');
    setCustomerPhone(target.customerPhone || '');
    setErrorMsg('');
    setStatusNotice(
      swapSnapshot
        ? `Resumed "${target.label}" and paused "${swapSnapshot.label}".`
        : `Resumed "${target.label}". Ready to add items or complete bill.`
    );
  };

  const handleDiscardPausedBill = (pausedId) => {
    setPausedBills((prev) => prev.filter((b) => b.id !== pausedId));
  };

  const handleSubmitBill = async () => {
    if (cart.length === 0) return;
    const netTotal =
      Math.round(cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
    const hasEnteredCash = cashReceived !== '' && cashReceived !== null && cashReceived !== undefined;
    const enteredCash = hasEnteredCash ? Number(cashReceived) || 0 : netTotal;
    if (hasEnteredCash && enteredCash < netTotal) {
      setErrorMsg(
        `Cash given (Rs. ${enteredCash.toFixed(2)}) is less than bill total (Rs. ${netTotal.toFixed(2)}).`
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        items: cart.map((item) => ({
          productId: item._id,
          name: item.name,
          tamilName: item.tamilName,
          category: item.category,
          unit: item.unit,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
        paymentMethod: 'Cash',
        cashReceived: enteredCash,
        customerName: customerName.trim() || 'Walk-in Customer',
        customerPhone: customerPhone.trim(),
      };

      const createdBill = await api.createBill(payload);
      autoKickCashDrawer(createdBill?._id || createdBill?.invoiceNumber);
      handleClearCart();
      setLastCompletedBill(createdBill);
      setStatusNotice(
        `Bill ${createdBill.invoiceNumber} completed! Counter cleared for next customer.`
      );
      await onBillCreated();
      onShowReceipt(createdBill);
    } catch (err) {
      setErrorMsg(err.message || 'Could not save bill.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pos-page-layout">
      {/* Status / Next Customer Banner */}
      {statusNotice && (
        <div
          style={{
            padding: '9px 14px',
            borderRadius: '10px',
            backgroundColor: 'var(--success-bg)',
            color: 'var(--success)',
            border: '1px solid rgba(74, 222, 128, 0.32)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '0.86rem',
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} />
            <span>{statusNotice}</span>
          </div>
          {lastCompletedBill && (
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '5px 11px', fontSize: '0.78rem' }}
              onClick={() => onShowReceipt(lastCompletedBill)}
            >
              <Printer size={13} /> {t('reprint')} {lastCompletedBill.invoiceNumber}
            </button>
          )}
        </div>
      )}

      <div className="pos-split-grid">
        {/* Left: Fixed Search/Filter + Scrollable Product Grid ONLY */}
        <div className="pos-catalog-column">
          <div className="card" style={{ padding: '14px', flexShrink: 0 }}>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: '11px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--espresso-muted)',
                  }}
                />
                <input
                  type="text"
                  className="input-field"
                  style={{ paddingLeft: '34px' }}
                  placeholder={t('searchProductsPlaceholder')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={active ? 'btn-primary' : 'btn-secondary'}
                    style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                  >
                    {tCategory(cat)}
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                backgroundColor: 'var(--danger-bg)',
                color: 'var(--danger)',
                fontSize: '0.88rem',
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              {errorMsg}
            </div>
          )}

          <div className="pos-products-scroll">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
                gap: '12px',
                paddingBottom: '12px',
                alignContent: 'start',
              }}
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  cartQty={cartQtyMap[product._id] || 0}
                  onAdd={handleAddToCart}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Still Customer Bill Panel */}
        <div className="pos-bill-still">
          <BillCartPanel
            cart={cart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            onPauseBill={handlePauseBill}
            pausedBills={pausedBills}
            onResumeBill={handleResumeBill}
            onDiscardPausedBill={handleDiscardPausedBill}
            cashReceived={cashReceived}
            setCashReceived={setCashReceived}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            submitting={submitting}
            onSubmitBill={handleSubmitBill}
          />
        </div>
      </div>
    </div>
  );
}
