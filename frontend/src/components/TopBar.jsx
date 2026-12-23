import { Languages, RefreshCw, ShieldCheck, User } from 'lucide-react';
import { useLanguage } from '../utils/i18n';

export default function TopBar({
  title,
  currentUser,
  onRefresh,
  onOpenBanner,
}) {
  const isAdmin = currentUser?.role === 'admin';
  const { lang, setLang, t } = useLanguage();

  return (
    <header className="topbar">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.35rem',
              fontWeight: 700,
              letterSpacing: '-0.01em',
              color: 'var(--burgundy)',
            }}
          >
            {title}
          </h1>
          <span className={`badge ${isAdmin ? 'badge-gold' : 'badge-burgundy'}`}>
            {isAdmin ? <ShieldCheck size={12} /> : <User size={12} />}
            {isAdmin ? t('adminMode') : t('cashierMode')}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        {/* English / Tamil Translator Switcher */}
        <div
          role="group"
          aria-label="Language switcher"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '2px',
            padding: '3px',
            borderRadius: '10px',
            backgroundColor: 'var(--linen-light)',
            border: '1px solid var(--border)',
          }}
        >
          <Languages size={14} color="var(--burgundy)" style={{ margin: '0 6px' }} />
          <button
            type="button"
            onClick={() => setLang('en')}
            style={{
              border: 'none',
              borderRadius: '7px',
              padding: '5px 10px',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              backgroundColor: lang === 'en' ? 'var(--burgundy)' : 'transparent',
              color: lang === 'en' ? '#FFFFFF' : 'var(--espresso)',
              transition: 'all 0.14s ease',
            }}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang('ta')}
            style={{
              border: 'none',
              borderRadius: '7px',
              padding: '5px 10px',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              backgroundColor: lang === 'ta' ? 'var(--burgundy)' : 'transparent',
              color: lang === 'ta' ? '#FFFFFF' : 'var(--espresso)',
              transition: 'all 0.14s ease',
            }}
          >
            தமிழ்
          </button>
        </div>

        {onOpenBanner && (
          <button type="button" className="btn-ghost" onClick={onOpenBanner}>
            {t('shopBanner')}
          </button>
        )}

        {onRefresh && (
          <button type="button" className="btn-secondary" onClick={onRefresh}>
            <RefreshCw size={15} />
            {t('refresh')}
          </button>
        )}
      </div>
    </header>
  );
}
