export default function SummaryStatCard({ label, value, hint, icon: Icon, highlight = false }) {
  return (
    <div
      className="card"
      style={{
        padding: '16px 18px',
        backgroundColor: highlight ? 'var(--linen-light)' : 'var(--surface)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--espresso-muted)' }}>
          {label}
        </span>
        {Icon && (
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: 'var(--caramel-soft)',
              color: 'var(--caramel)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon size={17} />
          </div>
        )}
      </div>

      <div
        style={{
          fontSize: '1.45rem',
          fontWeight: 700,
          color: highlight ? 'var(--caramel)' : 'var(--espresso)',
          letterSpacing: '-0.02em',
        }}
      >
        {value}
      </div>

      {hint && (
        <div style={{ fontSize: '0.78rem', color: 'var(--espresso-muted)' }}>{hint}</div>
      )}
    </div>
  );
}
