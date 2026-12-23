import { useEffect, useMemo, useState } from 'react';
import { Receipt, Wallet, Package, Printer } from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../utils/i18n';
import {
  formatCurrency,
  formatDateTime,
  getTodayDateInput,
} from '../utils/formatters';
import SummaryStatCard from '../components/SummaryStatCard';
import SalesBreakdownTable from '../components/SalesBreakdownTable';

export default function AccountPage({ currentUser, onShowReceipt }) {
  const { t } = useLanguage();
  const [todayBills, setTodayBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayStr = getTodayDateInput();

  useEffect(() => {
    let active = true;
    async function loadAccountBills() {
      setLoading(true);
      setError('');
      try {
        const billsData = await api.getBills({
          startDate: todayStr,
          endDate: todayStr,
          limit: 200,
        });
        if (active) {
          setTodayBills(Array.isArray(billsData) ? billsData : []);
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load account details.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAccountBills();
    return () => {
      active = false;
    };
  }, [todayStr]);

  const myName = (currentUser?.fullName || '').trim().toLowerCase();
  const myUsername = (currentUser?.username || '').trim().toLowerCase();

  const userBillsToday = useMemo(() => {
    const matched = todayBills.filter((b) => {
      const cashier = (b.cashierName || '').trim().toLowerCase();
      return cashier && (cashier === myName || cashier === myUsername);
    });
    return matched.length > 0 ? matched : todayBills;
  }, [todayBills, myName, myUsername]);

  const todayStats = useMemo(() => {
    const totalSales = userBillsToday.reduce((sum, b) => sum + (Number(b.netTotal) || 0), 0);
    const totalItems = userBillsToday.reduce(
      (sum, b) =>
        sum + (b.items?.reduce((itemSum, i) => itemSum + (Number(i.quantity) || 0), 0) || 0),
      0
    );
    return {
      billsCount: userBillsToday.length,
      totalSales: Math.round(totalSales * 100) / 100,
      totalItems,
    };
  }, [userBillsToday]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {error && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: 'var(--danger-bg)',
            color: 'var(--danger)',
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      {/* Today's Cashier Counter Summary */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '14px',
          opacity: loading ? 0.65 : 1,
        }}
      >
        <SummaryStatCard
          label={`${t('todaysBills')} (${todayStr})`}
          value={String(todayStats.billsCount)}
          hint="Bills generated today"
          icon={Receipt}
          highlight
        />
        <SummaryStatCard
          label={t('todaysTotalBilled')}
          value={formatCurrency(todayStats.totalSales)}
          hint="Cash counter collection today"
          icon={Wallet}
        />
        <SummaryStatCard
          label={t('itemsBilledToday')}
          value={String(todayStats.totalItems)}
          hint="Total bakery units billed"
          icon={Package}
        />
      </div>

      {/* Today's Recent Bills Table */}
      <SalesBreakdownTable
        title={`${t('todaysCounterBills')} (${todayStr})`}
        rows={userBillsToday}
        emptyMessage={loading ? 'Loading today’s bills...' : 'No bills issued today yet.'}
        columns={[
          {
            key: 'invoiceNumber',
            label: 'Bill No',
            render: (row) => <strong>{row.invoiceNumber}</strong>,
          },
          {
            key: 'billedAt',
            label: 'Time',
            render: (row) => formatDateTime(row.billedAt),
          },
          {
            key: 'customerName',
            label: 'Customer',
            render: (row) => row.customerName || 'Walk-in Customer',
          },
          {
            key: 'items',
            label: 'Items',
            align: 'right',
            render: (row) => row.items?.reduce((s, i) => s + i.quantity, 0) || 0,
          },
          { key: 'netTotal', label: 'Net Total', type: 'currency', align: 'right' },
          {
            key: 'actions',
            label: 'Receipt',
            align: 'right',
            render: (row) => (
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                onClick={() => onShowReceipt(row)}
              >
                <Printer size={13} /> Dot-Matrix
              </button>
            ),
          },
        ]}
      />
    </div>
  );
}
