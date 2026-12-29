import { useCallback, useEffect, useState } from 'react';
import Layout from './components/Layout';
import BakeryBanner from './components/BakeryBanner';
import DotMatrixReceiptModal from './components/DotMatrixReceiptModal';
import LoginPage from './pages/LoginPage';
import PosBillingPage from './pages/PosBillingPage';
import SalesReportsPage from './pages/SalesReportsPage';
import BillHistoryPage from './pages/BillHistoryPage';
import ProductsPage from './pages/ProductsPage';
import AccountPage from './pages/AccountPage';
import { api, clearStoredAuth, getStoredAuth } from './services/api';
import { useLanguage } from './utils/i18n';

const PAGE_TITLE_KEYS = {
  pos: { title: 'posTitle', subtitle: 'posSubtitle' },
  reports: { title: 'reportsTitle', subtitle: 'reportsSubtitle' },
  bills: { title: 'billsTitle', subtitle: 'billsSubtitle' },
  products: { title: 'productsTitle', subtitle: 'productsSubtitle' },
  account: { title: 'accountTitle', subtitle: 'accountSubtitle' },
  cashierAccount: { title: 'cashierAccountTitle', subtitle: 'cashierAccountSubtitle' },
};

export default function App() {
  const { t } = useLanguage();
  const [currentUser, setCurrentUser] = useState(() => getStoredAuth()?.user || null);
  const [activePage, setActivePage] = useState('pos');
  const [reportSectionTab, setReportSectionTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [overview, setOverview] = useState(null);
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);
  const [loadError, setLoadError] = useState('');

  const handleLogout = useCallback(() => {
    clearStoredAuth();
    setCurrentUser(null);
    setProducts([]);
    setOverview(null);
    setActivePage('pos');
  }, []);

  useEffect(() => {
    const onExpired = () => handleLogout();
    window.addEventListener('inkaran-auth-expired', onExpired);
    return () => window.removeEventListener('inkaran-auth-expired', onExpired);
  }, [handleLogout]);

  const isAdmin = currentUser?.role === 'admin';

  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setLoadError('');
    try {
      const prodData = await api.getProducts();
      setProducts(prodData);
      if (currentUser.role === 'admin') {
        const overviewData = await api.getOverview();
        setOverview(overviewData);
      } else {
        setOverview(null);
      }
    } catch (err) {
      setLoadError(err.message || 'Could not connect to Inkaran Bakery API.');
    }
  }, [currentUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!isAdmin && activePage === 'reports') {
      setActivePage('pos');
    }
  }, [isAdmin, activePage]);

  if (!currentUser) {
    return <LoginPage onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  const safePage = !isAdmin && activePage === 'reports' ? 'pos' : activePage;
  const metaKeyName = safePage === 'account' && !isAdmin ? 'cashierAccount' : safePage;
  const metaKeys = PAGE_TITLE_KEYS[metaKeyName] || PAGE_TITLE_KEYS.pos;
  const meta = {
    title: t(metaKeys.title),
    subtitle: t(metaKeys.subtitle),
  };

  return (
    <>
      <Layout
        activePage={safePage}
        onNavigate={(nextPage) => {
          if (!isAdmin && nextPage === 'reports') return;
          setActivePage(nextPage);
        }}
        reportSectionTab={reportSectionTab}
        onSelectReportSection={(nextSection) => {
          if (!isAdmin) return;
          setReportSectionTab(nextSection);
          setActivePage('reports');
        }}
        title={meta.title}
        subtitle={meta.subtitle}
        overview={overview}
        currentUser={currentUser}
        onLogout={handleLogout}
        onRefresh={loadData}
        onOpenBanner={() => setShowBanner(true)}
        isPosMode={safePage === 'pos'}
      >
        {loadError && (
          <div
            style={{
              padding: '12px 16px',
              marginBottom: '16px',
              borderRadius: '10px',
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger)',
              fontWeight: 600,
            }}
          >
            {loadError}
          </div>
        )}

        {safePage === 'pos' && (
          <PosBillingPage
            products={products}
            onBillCreated={loadData}
            onShowReceipt={(bill) => setActiveReceipt(bill)}
          />
        )}

        {isAdmin && safePage === 'reports' && (
          <SalesReportsPage
            overview={overview}
            sectionTab={reportSectionTab}
            onSectionTabChange={setReportSectionTab}
            onShowReceipt={(bill) => setActiveReceipt(bill)}
          />
        )}

        {safePage === 'bills' && (
          <BillHistoryPage onShowReceipt={(bill) => setActiveReceipt(bill)} />
        )}

        {safePage === 'products' && (
          <ProductsPage
            products={products}
            currentUser={currentUser}
            onProductsChanged={loadData}
          />
        )}

        {safePage === 'account' && (
          <AccountPage
            currentUser={currentUser}
            onShowReceipt={(bill) => setActiveReceipt(bill)}
          />
        )}
      </Layout>

      <DotMatrixReceiptModal
        bill={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />

      <BakeryBanner isOpen={showBanner} onClose={() => setShowBanner(false)} />
    </>
  );
}
