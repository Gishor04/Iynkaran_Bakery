import { formatCompactCurrency } from '../utils/formatters';

export default function SalesTrendChart({ title, subtitle, data = [], onBarClick }) {
  const maxSales = Math.max(1, ...data.map((d) => d.sales || 0));

  return (
    <div className="card" style={{ padding: '18px 20px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: '16px',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', color: 'var(--burgundy)' }}>
            {title}
          </h3>
          {subtitle && (
            <div style={{ fontSize: '0.8rem', color: 'var(--espresso-muted)', marginTop: '2px' }}>
              {subtitle}
            </div>
          )}
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--espresso-muted)' }}>
          Peak: <strong style={{ color: 'var(--burgundy)' }}>{formatCompactCurrency(maxSales)}</strong>
        </div>
      </div>

      {data.length === 0 ? (
        <div style={{ padding: '32px', textAlign: 'center', color: 'var(--espresso-muted)' }}>
          No sales recorded for this period.
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: data.length > 20 ? '4px' : '10px',
            height: '220px',
            paddingTop: '24px',
            paddingBottom: '6px',
            borderBottom: '1px solid var(--border)',
            overflowX: 'auto',
          }}
        >
          {data.map((item) => {
            const pct = Math.round(((item.sales || 0) / maxSales) * 100);
            const hasSales = (item.sales || 0) > 0;
            return (
              <div
                key={item.label}
                onClick={() => onBarClick && hasSales && onBarClick(item)}
                title={`${item.label}: ${formatCompactCurrency(item.sales)} (${item.bills || 0} bills)`}
                style={{
                  flex: 1,
                  minWidth: data.length > 20 ? '18px' : '32px',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  cursor: onBarClick && hasSales ? 'pointer' : 'default',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    maxWidth: '38px',
                    height: `${hasSales ? Math.max(6, pct) : 2}%`,
                    background: hasSales
                      ? 'linear-gradient(180deg, #60A5FA 0%, #1D4ED8 52%, #09152E 100%)'
                      : 'var(--linen)',
                    borderRadius: '6px 6px 0 0',
                    transition: 'height 0.25s ease, opacity 0.15s ease',
                  }}
                />
                <div
                  style={{
                    fontSize: '0.68rem',
                    color: hasSales ? 'var(--espresso)' : 'var(--espresso-muted)',
                    fontWeight: hasSales ? 700 : 400,
                    marginTop: '6px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
