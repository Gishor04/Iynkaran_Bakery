import { useEffect, useState } from 'react';
import {
  Receipt,
  BarChart3,
  Croissant,
  History,
  MapPin,
  Phone,
  FileBadge2,
  LogOut,
  ShieldCheck,
  User,
  UserCircle,
  Layers,
  Package,
  FileText,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { BAKERY_INFO } from '../utils/formatters';
import { useLanguage } from '../utils/i18n';

const REPORT_SUBMENU = [
  { id: 'overview', labelKey: 'subOverview', icon: BarChart3 },
  { id: 'breakdown', labelKey: 'subBreakdown', icon: Layers },
  { id: 'products', labelKey: 'subProducts', icon: Package },
  { id: 'bills', labelKey: 'subBills', icon: FileText },
];

export default function Sidebar({
  activePage,
  onNavigate,
  reportSectionTab = 'overview',
  onSelectReportSection,
  currentUser,
  onLogout,
}) {
  const { t } = useLanguage();
  const isAdmin = currentUser?.role === 'admin';
  const [reportsExpanded, setReportsExpanded] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (activePage !== 'reports') {
      setReportsExpanded(false);
    }
  }, [activePage]);

  const navItems = [
    { id: 'pos', label: t('navPos'), icon: Receipt },
    ...(isAdmin
      ? [{ id: 'reports', label: t('navReports'), icon: BarChart3 }]
      : []),
    { id: 'bills', label: t('navBills'), icon: History },
    { id: 'products', label: t('navProducts'), icon: Croissant },
    {
      id: 'account',
      label: isAdmin ? t('navAccountAdmin') : t('navAccountUser'),
      icon: UserCircle,
    },
  ];

  return (
    <aside className={`sidebar${collapsed ? ' sidebar-collapsed' : ''}`}>
      <div>
        {/* Brand Header + Minimize Toggle */}
        <div
          style={{
            padding: collapsed ? '8px 6px' : '10px 11px',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(191, 219, 254, 0.25)',
            marginBottom: '12px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: collapsed ? 'center' : 'flex-start',
              justifyContent: collapsed ? 'center' : 'space-between',
              flexDirection: collapsed ? 'column' : 'row',
              gap: '6px',
            }}
          >
            {collapsed ? (
              <div
                title={`${BAKERY_INFO.englishName} (${BAKERY_INFO.tamilName})`}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.92rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  letterSpacing: '0.04em',
                }}
              >
                IB
              </div>
            ) : (
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.94rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                  minWidth: 0,
                }}
              >
                {BAKERY_INFO.englishName}
              </div>
            )}

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              title={collapsed ? 'Expand side menu' : 'Minimize side menu'}
              aria-label={collapsed ? 'Expand side menu' : 'Minimize side menu'}
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '7px',
                border: '1px solid rgba(191, 219, 254, 0.28)',
                backgroundColor: 'rgba(9, 21, 46, 0.5)',
                color: '#DBEAFE',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {collapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
            </button>
          </div>

          {!collapsed && (
            <>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#BFDBFE',
                  marginTop: '3px',
                  whiteSpace: 'nowrap',
                  lineHeight: 1.25,
                }}
              >
                {BAKERY_INFO.tamilName}
              </div>
              <div
                style={{
                  fontSize: '0.68rem',
                  color: 'rgba(241, 245, 250, 0.8)',
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <FileBadge2 size={12} color="#93C5FD" />
                <span>Reg: {BAKERY_INFO.regNo}</span>
              </div>
            </>
          )}
        </div>

        {/* Navigation */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const isReports = item.id === 'reports';
            return (
              <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <button
                  type="button"
                  title={collapsed ? item.label : undefined}
                  onClick={() => {
                    if (isReports) {
                      if (activePage === 'reports') {
                        setReportsExpanded((prev) => !prev);
                      } else {
                        setReportsExpanded(true);
                        onNavigate('reports');
                      }
                    } else {
                      setReportsExpanded(false);
                      onNavigate(item.id);
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'space-between',
                    gap: '8px',
                    width: '100%',
                    textAlign: 'left',
                    padding: collapsed ? '9px 6px' : '8px 10px',
                    borderRadius: '10px',
                    border: isActive
                      ? '1px solid rgba(191, 219, 254, 0.55)'
                      : '1px solid transparent',
                    background: isActive
                      ? 'linear-gradient(135deg, #1D4ED8 0%, #13358F 100%)'
                      : 'transparent',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <Icon size={17} strokeWidth={isActive ? 2.4 : 2} style={{ flexShrink: 0 }} />
                    {!collapsed && (
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', lineHeight: 1.25 }}>
                        {item.label}
                      </div>
                    )}
                  </div>
                  {!collapsed && isReports && (
                    <span style={{ opacity: 0.85, display: 'inline-flex', alignItems: 'center' }}>
                      {reportsExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </span>
                  )}
                </button>

                {isReports && reportsExpanded && (!collapsed || activePage === 'reports') && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                      marginLeft: collapsed ? 0 : '13px',
                      paddingLeft: collapsed ? 0 : '8px',
                      borderLeft: collapsed ? 'none' : '1px solid rgba(191, 219, 254, 0.25)',
                    }}
                  >
                    {REPORT_SUBMENU.map((sub) => {
                      const SubIcon = sub.icon;
                      const subLabel = t(sub.labelKey);
                      const isSubActive =
                        activePage === 'reports' && reportSectionTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          title={collapsed ? subLabel : undefined}
                          onClick={() => {
                            if (onSelectReportSection) {
                              onSelectReportSection(sub.id);
                            } else {
                              onNavigate('reports');
                            }
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: collapsed ? 'center' : 'flex-start',
                            gap: '7px',
                            width: '100%',
                            textAlign: 'left',
                            padding: collapsed ? '6px' : '5px 8px',
                            borderRadius: '7px',
                            border: isSubActive
                              ? '1px solid rgba(191, 219, 254, 0.45)'
                              : '1px solid transparent',
                            backgroundColor: isSubActive
                              ? 'rgba(255, 255, 255, 0.14)'
                              : 'transparent',
                            color: isSubActive ? '#FFFFFF' : 'rgba(241, 245, 250, 0.8)',
                            fontSize: '0.75rem',
                            fontWeight: isSubActive ? 700 : 500,
                            cursor: 'pointer',
                            transition: 'all 0.14s ease',
                          }}
                        >
                          <SubIcon
                            size={13}
                            color={isSubActive ? '#BFDBFE' : 'rgba(191, 219, 254, 0.72)'}
                          />
                          {!collapsed && <span>{subLabel}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Contact + Logged-in User Footer */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
        {!collapsed && (
          <div
            style={{
              padding: '8px 10px',
              borderRadius: '9px',
              backgroundColor: 'rgba(9, 21, 46, 0.45)',
              fontSize: '0.71rem',
              color: 'rgba(241, 245, 250, 0.85)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '5px' }}>
              <MapPin size={12} style={{ flexShrink: 0, marginTop: '2px', color: '#93C5FD' }} />
              <span>{BAKERY_INFO.tamilAddress}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '5px' }}>
              <Phone size={12} style={{ flexShrink: 0, marginTop: '2px', color: '#93C5FD' }} />
              <span style={{ fontWeight: 700, color: '#FFFFFF', lineHeight: 1.35 }}>{BAKERY_INFO.phone}</span>
            </div>
          </div>
        )}

        <div
          style={{
            padding: collapsed ? '8px 6px' : '9px 10px',
            borderRadius: '10px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(191, 219, 254, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            gap: '7px',
          }}
        >
          <div
            title={
              collapsed
                ? `${currentUser?.fullName || currentUser?.username} (${isAdmin ? 'Admin' : 'Cashier'})`
                : undefined
            }
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: '7px',
              minWidth: 0,
            }}
          >
            {isAdmin ? (
              <ShieldCheck size={15} color="#93C5FD" style={{ flexShrink: 0 }} />
            ) : (
              <User size={15} color="#BFDBFE" style={{ flexShrink: 0 }} />
            )}
            {!collapsed && (
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    color: '#FFFFFF',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {currentUser?.fullName || currentUser?.username}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#BFDBFE', fontWeight: 700 }}>
                  {isAdmin ? t('adminAccess') : t('userAccess')}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            title={collapsed ? t('switchLogout') : undefined}
            style={{
              width: '100%',
              padding: collapsed ? '6px' : '6px 8px',
              borderRadius: '7px',
              border: '1px solid rgba(191, 219, 254, 0.28)',
              backgroundColor: 'rgba(9, 21, 46, 0.55)',
              color: '#FFFFFF',
              fontSize: '0.74rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px',
            }}
          >
            <LogOut size={13} />
            {!collapsed && <span>{t('switchLogout')}</span>}
          </button>
        </div>

        {/* Powered By Footer */}
        {!collapsed && (
          <div
            style={{
              textAlign: 'center',
              color: '#FFFFFF',
              opacity: 0.9,
              paddingTop: '4px',
              lineHeight: 1.35,
              userSelect: 'none',
            }}
          >
            <div
              style={{
                fontSize: '0.54rem',
                fontWeight: 600,
                color: '#BFDBFE',
                opacity: 0.78,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
              }}
            >
              POWERED BY
            </div>
            <div
              style={{
                fontSize: '0.68rem',
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              AVENTRIX SOLUTIONS
            </div>
            <div
              style={{
                fontSize: '0.63rem',
                fontWeight: 500,
                color: '#93C5FD',
                marginTop: '2px',
              }}
            >
            
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
