import { useEffect, useState } from 'react';
import { Search, Printer } from 'lucide-react';
import { api } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { useLanguage } from '../utils/i18n';
import SalesBreakdownTable from '../components/SalesBreakdownTable';

export default function BillHistoryPage({ onShowReceipt }) {
  const { t } = useLanguage();
  const [bills, setBills] = useState([]);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchBills = async () => {
    setLoading(true);
    try {
      const params = { limit: 150 };
      if (search.trim()) params.search = search.trim();
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const data = await api.getBills(params);
      setBills(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [startDate, endDate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchBills();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <form
        onSubmit={handleSearchSubmit}
        className="card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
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
            placeholder={t('searchBillsPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <input
          type="date"
          className="input-field"
          style={{ width: 'auto' }}
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          title="From date"
        />
        <input
          type="date"
          className="input-field"
          style={{ width: 'auto' }}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          title="To date"
        />

        <button type="submit" className="btn-primary">
          {t('searchBtn')}
        </button>
      </form>

      <SalesBreakdownTable
        title={loading ? 'Loading Bills...' : `Customer Bills (${bills.length})`}
        rows={bills}
        columns={[
          {
            key: 'invoiceNumber',
            label: 'Bill No',
            render: (row) => <strong>{row.invoiceNumber}</strong>,
          },
          {
            key: 'billedAt',
            label: 'Date & Time',
            render: (row) => formatDateTime(row.billedAt),
          },
          {
            key: 'customerName',
            label: 'Customer',
            render: (row) => (
              <div>
                <div>{row.customerName || 'Walk-in Customer'}</div>
                {row.customerPhone && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--espresso-muted)' }}>
                    {row.customerPhone}
                  </div>
                )}
              </div>
            ),
          },
          {
            key: 'items',
            label: 'Items',
            align: 'right',
            render: (row) => row.items?.reduce((s, i) => s + i.quantity, 0) || 0,
          },
          {
            key: 'paymentMethod',
            label: 'Payment',
            render: (row) => <span className="badge badge-linen">{row.paymentMethod}</span>,
          },
          {
            key: 'netTotal',
            label: 'Total / Paid / Change',
            align: 'right',
            render: (row) => (
              <div style={{ textAlign: 'right' }}>
                <strong>{formatCurrency(row.netTotal)}</strong>
                <div style={{ fontSize: '0.73rem', color: 'var(--espresso-muted)' }}>
                  Cash: {formatCurrency(row.cashReceived ?? row.netTotal)} | Bal: {formatCurrency(row.balance || 0)}
                </div>
              </div>
            ),
          },
          {
            key: 'actions',
            label: 'Reprint',
            align: 'right',
            render: (row) => (
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '6px 11px', fontSize: '0.8rem' }}
                onClick={() => onShowReceipt(row)}
              >
                <Printer size={14} /> Print Bill
              </button>
            ),
          },
        ]}
      />
    </div>
  );
}
