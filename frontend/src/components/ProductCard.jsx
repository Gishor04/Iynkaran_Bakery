import { Plus } from 'lucide-react';
import { formatCompactCurrency } from '../utils/formatters';
import { useLanguage } from '../utils/i18n';

const CATEGORY_BADGE_STYLES = {
  'Bread & Buns': { bg: 'rgba(19, 53, 143, 0.92)', text: '#FFFFFF' },
  'Pastries & Savories': { bg: 'rgba(29, 78, 216, 0.92)', text: '#FFFFFF' },
  Cakes: { bg: 'rgba(22, 46, 92, 0.92)', text: '#F1F5FA' },
  'Cookies & Biscuits': { bg: 'rgba(9, 21, 46, 0.92)', text: '#FFFFFF' },
  Beverages: { bg: 'rgba(30, 64, 175, 0.92)', text: '#F8FAFC' },
};

export default function ProductCard({ product, onAdd, cartQty = 0 }) {
  const { t, tCategory } = useLanguage();
  const outOfStock = !product.isAvailable || product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= product.minStock;
  const imgSrc = product.image || '/images/products/buns.jpg';
  const badgeColor = CATEGORY_BADGE_STYLES[product.category] || {
    bg: 'rgba(9, 21, 46, 0.9)',
    text: '#FFFFFF',
  };

  return (
    <button
      type="button"
      disabled={outOfStock}
      onClick={() => onAdd(product)}
      className="card product-card-hover"
      style={{
        textAlign: 'left',
        padding: 0,
        overflow: 'hidden',
        cursor: outOfStock ? 'not-allowed' : 'pointer',
        opacity: outOfStock ? 0.55 : 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        border: cartQty > 0 ? '2px solid var(--caramel)' : '1px solid var(--border)',
        backgroundColor: cartQty > 0 ? 'var(--linen-light)' : 'var(--surface)',
      }}
    >
      {/* Product Photo */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '136px',
          backgroundColor: 'var(--linen)',
          overflow: 'hidden',
        }}
      >
        <img
          src={imgSrc}
          alt={product.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />

        {/* Category Pill */}
        <span
          style={{
            position: 'absolute',
            top: '8px',
            left: '8px',
            backgroundColor: badgeColor.bg,
            color: badgeColor.text,
            fontSize: '0.68rem',
            fontWeight: 700,
            padding: '3px 9px',
            borderRadius: '999px',
            backdropFilter: 'blur(4px)',
            boxShadow: '0 2px 6px rgba(0,0,0,0.18)',
          }}
        >
          {tCategory(product.category)}
        </span>

        {/* Cart Qty Pill */}
        {cartQty > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              background: 'linear-gradient(135deg, #162E5C 0%, #09152E 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.78rem',
              padding: '3px 9px',
              borderRadius: '999px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
            }}
          >
            ×{cartQty}
          </span>
        )}

        {/* Floating Price Tag */}
        <span
          style={{
            position: 'absolute',
            bottom: '8px',
            right: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            color: 'var(--burgundy)',
            fontWeight: 800,
            fontSize: '0.86rem',
            padding: '3px 10px',
            borderRadius: '8px',
            border: '1px solid rgba(15, 37, 74, 0.24)',
            boxShadow: '0 2px 8px rgba(9, 21, 46, 0.16)',
          }}
        >
          {formatCompactCurrency(product.price)}
        </span>
      </div>

      {/* Product Info */}
      <div
        style={{
          padding: '11px 12px 12px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '8px',
          flex: 1,
          width: '100%',
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--espresso)' }}>
            {product.name}
          </div>
          {product.tamilName && (
            <div style={{ fontSize: '0.77rem', color: 'var(--espresso-muted)', marginTop: '2px' }}>
              {product.tamilName}
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '7px',
            borderTop: '1px solid var(--linen)',
          }}
        >
          <div
            style={{
              fontSize: '0.73rem',
              fontWeight: 600,
              color: outOfStock
                ? 'var(--danger)'
                : lowStock
                ? 'var(--warning)'
                : 'var(--espresso-muted)',
            }}
          >
            {outOfStock ? t('outOfStock') : `${t('stockLabel')}: ${product.stock} ${product.unit}`}
          </div>

          <span
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #1D4ED8 0%, #13358F 100%)',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(19, 53, 143, 0.28)',
            }}
          >
            <Plus size={15} />
          </span>
        </div>
      </div>
    </button>
  );
}
