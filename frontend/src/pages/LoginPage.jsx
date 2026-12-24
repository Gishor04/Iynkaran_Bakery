import { useState } from 'react';
import {
  ShieldCheck,
  User,
  Lock,
  ArrowRight,
  Sparkles,
  Croissant,
  Coffee,
  CakeSlice,
} from 'lucide-react';
import { api, setStoredAuth } from '../services/api';
import { BAKERY_INFO } from '../utils/formatters';

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('user');
  const [password, setPassword] = useState('user123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectRolePreset = (roleType) => {
    setError('');
    if (roleType === 'admin') {
      setUsername('admin');
      setPassword('admin123');
    } else {
      setUsername('user');
      setPassword('user123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.login(username, password);
      setStoredAuth(data.token, data.user);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        minHeight: '100vh',
        overflow: 'hidden',
        background:
          'linear-gradient(125deg, #09152E 0%, #12264D 42%, #E6EEF8 42.2%, #F8FAFC 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        padding: '24px 24px 12px',
      }}
    >
      {/* Subtle Full-Bleed Artisan Bakery Photo Texture */}
      <img
        src="/images/products/pastries.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.16,
          filter: 'blur(3px) saturate(1.1)',
          transform: 'scale(1.04)',
          pointerEvents: 'none',
        }}
      />

      {/* Ambient Dark Blue & Light White Architectural Veil + Dot Pattern */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(rgba(29, 78, 216, 0.14) 1px, transparent 1px), radial-gradient(circle at 85% 18%, rgba(191, 219, 254, 0.55) 0%, transparent 40%), radial-gradient(circle at 12% 85%, rgba(29, 78, 216, 0.25) 0%, transparent 45%)',
          backgroundSize: '26px 26px, 100% 100%, 100% 100%',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle Floating Bakery Watermark Icons */}
      <Croissant
        aria-hidden="true"
        size={130}
        strokeWidth={1.2}
        style={{
          position: 'absolute',
          top: '36px',
          right: '48px',
          color: 'rgba(15, 37, 74, 0.08)',
          transform: 'rotate(-16deg)',
          pointerEvents: 'none',
        }}
      />
      <CakeSlice
        aria-hidden="true"
        size={120}
        strokeWidth={1.2}
        style={{
          position: 'absolute',
          bottom: '34px',
          left: '44px',
          color: 'rgba(191, 219, 254, 0.12)',
          transform: 'rotate(12deg)',
          pointerEvents: 'none',
        }}
      />
      <Coffee
        aria-hidden="true"
        size={96}
        strokeWidth={1.2}
        style={{
          position: 'absolute',
          bottom: '44px',
          right: '70px',
          color: 'rgba(15, 37, 74, 0.07)',
          transform: 'rotate(-10deg)',
          pointerEvents: 'none',
        }}
      />

      <div
        className="card"
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '960px',
          width: '100%',
          margin: 'auto 0',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          boxShadow: '0 26px 70px rgba(9, 21, 46, 0.34)',
        }}
      >
        {/* Left Hero Showcase */}
        <div
          style={{
            background: 'linear-gradient(155deg, #162E5C 0%, #09152E 100%)',
            color: '#FFFFFF',
            padding: '32px 28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '20px',
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 12px',
                borderRadius: '999px',
                backgroundColor: 'rgba(147, 197, 253, 0.2)',
                color: '#BFDBFE',
                fontSize: '0.76rem',
                fontWeight: 700,
                marginBottom: '14px',
              }}
            >
              <Sparkles size={13} /> Freshly Baked POS & Billing
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2rem',
                color: '#FFFFFF',
                lineHeight: 1.2,
              }}
            >
              {BAKERY_INFO.englishName}
            </h1>
            <div
              style={{
                fontSize: '1.18rem',
                fontWeight: 700,
                color: '#BFDBFE',
                marginTop: '4px',
              }}
            >
              {BAKERY_INFO.tamilName}
            </div>
            <p
              style={{
                fontSize: '0.88rem',
                color: 'rgba(241, 245, 250, 0.84)',
                marginTop: '10px',
              }}
            >
              {BAKERY_INFO.tamilAddress} • Tel: {BAKERY_INFO.phone}
              <br />
              Reg. No: {BAKERY_INFO.regNo}
            </p>
          </div>

          <img
            src="/images/bakery-banner.jpg"
            alt="Inkaran Bakery Banner"
            style={{
              width: '100%',
              borderRadius: '12px',
              border: '2px solid rgba(191, 219, 254, 0.38)',
              boxShadow: '0 10px 24px rgba(0, 0, 0, 0.35)',
            }}
          />

          <div
            style={{
              fontSize: '0.78rem',
              color: 'rgba(241, 245, 250, 0.82)',
              borderTop: '1px solid rgba(255, 255, 255, 0.16)',
              paddingTop: '12px',
            }}
          >
            <strong>Role Protection:</strong> Cashier (User) can bill & print receipts; only{' '}
            <strong style={{ color: '#BFDBFE' }}>Admin</strong> can view Sales Reports & change prices.
            {/* <div style={{ marginTop: '8px', fontSize: '0.74rem', color: '#DBEAFE' }}>
              Powered by <strong>AVENTRIX SOLUTIONS</strong> • Innovate • Develop • Transform.
            </div> */}
          </div>
        </div>

        {/* Right Login Form */}
        <div
          style={{
            padding: '34px 30px',
            backgroundColor: 'var(--surface)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem' }}>
            Sign In to Counter
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--espresso-muted)', marginTop: '4px' }}>
            Choose User (Cashier) or Admin account below
          </p>

          {/* Role Quick-Select Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              marginTop: '18px',
              marginBottom: '18px',
            }}
          >
            <button
              type="button"
              onClick={() => selectRolePreset('user')}
              style={{
                padding: '12px',
                borderRadius: '12px',
                border:
                  username === 'user' ? '2px solid var(--burgundy)' : '1px solid var(--border)',
                backgroundColor: username === 'user' ? 'var(--linen-light)' : 'var(--ivory)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 700 }}>
                <User size={16} color="var(--burgundy)" />
                <span>User (Cashier)</span>
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--espresso-muted)', marginTop: '4px' }}>
                POS Billing & Print Bills
                <br />
                <code>user / user123</code>
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectRolePreset('admin')}
              style={{
                padding: '12px',
                borderRadius: '12px',
                border:
                  username === 'admin' ? '2px solid var(--caramel)' : '1px solid var(--border)',
                backgroundColor: username === 'admin' ? 'var(--caramel-soft)' : 'var(--ivory)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 700 }}>
                <ShieldCheck size={16} color="var(--caramel-hover)" />
                <span>Admin (Owner)</span>
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--espresso-muted)', marginTop: '4px' }}>
                Reports + Price Control
                <br />
                <code>admin / admin123</code>
              </div>
            </button>
          </div>

          {error && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                backgroundColor: 'var(--danger-bg)',
                color: 'var(--danger)',
                fontSize: '0.86rem',
                fontWeight: 600,
                marginBottom: '14px',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '5px' }}>
                Username
              </label>
              <input
                required
                type="text"
                className="input-field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin or user"
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '5px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '11px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--espresso-muted)',
                  }}
                />
                <input
                  required
                  type="password"
                  className="input-field"
                  style={{ paddingLeft: '34px' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ padding: '12px', marginTop: '4px', fontSize: '0.96rem' }}
            >
              {loading ? 'Signing in...' : 'Enter Inkaran Bakery POS'}
              <ArrowRight size={17} />
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Branding Footer */}
      <footer
        style={{
          position: 'relative',
          zIndex: 1,
          paddingTop: '4px',
          fontSize: '0.78rem',
          fontWeight: 600,
          color: '#09152E',
          opacity: 0.88,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          textAlign: 'center',
          userSelect: 'none',
        }}
      >
        <span style={{ opacity: 0.72, fontSize: '0.72rem' }}>POWERED BY</span>{' '}
        <span style={{ fontWeight: 800, color: '#09152E', fontSize: '0.84rem', letterSpacing: '0.14em' }}>
          AVENTRIX SOLUTIONS
        </span>
      </footer>
    </div>
  );
}
