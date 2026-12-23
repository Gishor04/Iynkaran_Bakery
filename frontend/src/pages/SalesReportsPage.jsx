import { useEffect, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  TrendingUp,
  Receipt,
  Package,
  Printer,
  Wallet,
  FileDown,
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../utils/i18n';
import { downloadSalesReportPdf } from '../utils/salesPdfExport';
import {
  formatCurrency,
  formatCompactCurrency,
  formatDateTime,
  getTodayDateInput,
} from '../utils/formatters';
import SummaryStatCard from '../components/SummaryStatCard';
import SalesTrendChart from '../components/SalesTrendChart';
import SalesBreakdownTable from '../components/SalesBreakdownTable';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

function buildSyncedDate(year, month, currentDay) {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const safeDay = Math.min(daysInMonth, Math.max(1, currentDay));
  return `${year}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

export default function SalesReportsPage({
  overview,
  sectionTab: controlledSectionTab,
  onSectionTabChange,
  onShowReceipt,
}) {
  const { t } = useLanguage();
  const todayStr = getTodayDateInput();
  const [tab, setTab] = useState('daily'); // 'daily' | 'monthly' | 'yearly'
  const [internalSectionTab, setInternalSectionTab] = useState('overview'); // 'overview' | 'breakdown' | 'products' | 'bills'
  const sectionTab = controlledSectionTab || internalSectionTab;
  const setSectionTab = onSectionTabChange || setInternalSectionTab;
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const selectedYear = Number(selectedDate.slice(0, 4)) || Number(todayStr.slice(0, 4));
  const selectedMonth = Number(selectedDate.slice(5, 7)) || Number(todayStr.slice(5, 7));
  const selectedDay = Number(selectedDate.slice(8, 10)) || Number(todayStr.slice(8, 10));

  const [dateSnapshot, setDateSnapshot] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const availableYears =
    overview?.availableYears?.length > 0 ? overview.availableYears : [2026, 2025, 2024];

  const handleDateChange = (nextDate) => {
    if (!nextDate) return;
    setSelectedDate(nextDate);
  };

  const handleMonthChange = (nextMonth) => {
    setSelectedDate(buildSyncedDate(selectedYear, nextMonth, selectedDay));
  };

  const handleYearChange = (nextYear) => {
    setSelectedDate(buildSyncedDate(nextYear, selectedMonth, selectedDay));
  };

  useEffect(() => {
    let active = true;
    async function loadReport() {
      setLoading(true);
      setError('');
      try {
        const snapshotPromise = api.getSalesByDate(selectedDate);
        const detailPromise =
          tab === 'daily'
            ? api.getDailySales(selectedDate)
            : tab === 'monthly'
            ? api.getMonthlySales(selectedYear, selectedMonth)
            : api.getYearlySales(selectedYear);

        const [snapshot, detailData] = await Promise.all([snapshotPromise, detailPromise]);
        if (active) {
          setDateSnapshot(snapshot);
          setReport(detailData);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load sales report.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadReport();
    return () => {
      active = false;
    };
  }, [tab, selectedDate, selectedMonth, selectedYear]);

  const summary = report?.summary || {
    totalSales: 0,
    totalBills: 0,
    totalItemsSold: 0,
    averageBillValue: 0,
    totalDiscount: 0,
  };

  const monthLabel = MONTHS[selectedMonth - 1]?.label || '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Unified Date & Period Switcher */}
      <div
        className="card"
        style={{
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'daily', label: t('dailySales'), icon: Calendar },
              { id: 'monthly', label: t('monthlySales'), icon: CalendarDays },
              { id: 'yearly', label: t('yearlySales'), icon: TrendingUp },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={active ? 'btn-primary' : 'btn-secondary'}
                  onClick={() => setTab(item.id)}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '0.85rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--burgundy)' }}>{t('pickDate')}</span>
              <input
                type="date"
                className="input-field"
                style={{ width: 'auto' }}
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
              />
            </label>

            <select
              className="input-field"
              style={{ width: 'auto' }}
              value={selectedMonth}
              onChange={(e) => handleMonthChange(Number(e.target.value))}
              title="Month"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>

            <select
              className="input-field"
              style={{ width: 'auto' }}
              value={selectedYear}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              title="Year"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn-burgundy"
              disabled={!report || loading}
              onClick={() =>
                downloadSalesReportPdf({
                  tab,
                  selectedDate,
                  selectedYear,
                  monthLabel,
                  dateSnapshot,
                  report,
                })
              }
            >
              <FileDown size={16} />
              {t('downloadPdf')}
            </button>
          </div>
        </div>

        {/* Instant Day / Month / Year Totals for Any Selected Date */}
        {dateSnapshot && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '12px',
              paddingTop: '12px',
              borderTop: '1px solid var(--border)',
            }}
          >
            <button
              type="button"
              onClick={() => setTab('daily')}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: '11px',
                cursor: 'pointer',
                border: tab === 'daily' ? '2px solid var(--burgundy)' : '1px solid var(--border)',
                backgroundColor: tab === 'daily' ? 'var(--linen-light)' : 'var(--ivory)',
              }}
            >
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--espresso-muted)' }}>
                {t('daySalesCaps')} ({dateSnapshot.date})
              </div>
              <div style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--burgundy)', marginTop: '3px' }}>
                {formatCurrency(dateSnapshot.daySummary?.totalSales)}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--espresso-muted)', marginTop: '2px' }}>
                {dateSnapshot.daySummary?.totalBills || 0} bills •{' '}
                {dateSnapshot.daySummary?.totalItemsSold || 0} items
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTab('monthly')}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: '11px',
                cursor: 'pointer',
                border: tab === 'monthly' ? '2px solid var(--burgundy)' : '1px solid var(--border)',
                backgroundColor: tab === 'monthly' ? 'var(--linen-light)' : 'var(--ivory)',
              }}
            >
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--espresso-muted)' }}>
                {t('monthSalesCaps')} ({dateSnapshot.monthName} {dateSnapshot.year})
              </div>
              <div style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--burgundy)', marginTop: '3px' }}>
                {formatCurrency(dateSnapshot.monthSummary?.totalSales)}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--espresso-muted)', marginTop: '2px' }}>
                {dateSnapshot.monthSummary?.totalBills || 0} bills •{' '}
                {dateSnapshot.monthSummary?.totalItemsSold || 0} items
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTab('yearly')}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: '11px',
                cursor: 'pointer',
                border: tab === 'yearly' ? '2px solid var(--burgundy)' : '1px solid var(--border)',
                backgroundColor: tab === 'yearly' ? 'var(--linen-light)' : 'var(--ivory)',
              }}
            >
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--espresso-muted)' }}>
                {t('yearSalesCaps')} ({dateSnapshot.year})
              </div>
              <div style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--caramel-hover)', marginTop: '3px' }}>
                {formatCurrency(dateSnapshot.yearSummary?.totalSales)}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--espresso-muted)', marginTop: '2px' }}>
                {dateSnapshot.yearSummary?.totalBills || 0} bills •{' '}
                {dateSnapshot.yearSummary?.totalItemsSold || 0} items
              </div>
            </button>
          </div>
        )}
      </div>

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

      {/* Tab 1: Overview & Sales Trend (KPI Row + Chart) */}
      {sectionTab === 'overview' && (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '14px',
              opacity: loading ? 0.65 : 1,
            }}
          >
            <SummaryStatCard
              label={
                tab === 'daily'
                  ? `Day Sales (${selectedDate})`
                  : tab === 'monthly'
                  ? `${monthLabel} ${selectedYear} Sales`
                  : `${selectedYear} Total Sales`
              }
              value={formatCurrency(summary.totalSales)}
              hint={`Discounts given: ${formatCompactCurrency(summary.totalDiscount)}`}
              icon={Wallet}
              highlight
            />
            <SummaryStatCard
              label={t('totalCustomerBills')}
              value={String(summary.totalBills)}
              hint={
                tab === 'monthly'
                  ? `${report?.activeDays || 0} active billing days`
                  : tab === 'yearly'
                  ? `${report?.activeMonths || 0} active months`
                  : 'Invoices generated'
              }
              icon={Receipt}
            />
            <SummaryStatCard
              label={t('bakeryItemsSold')}
              value={String(summary.totalItemsSold)}
              hint="Total units across all bills"
              icon={Package}
            />
            <SummaryStatCard
              label={t('avgBillValue')}
              value={formatCurrency(summary.averageBillValue)}
              hint="Per customer invoice"
              icon={TrendingUp}
            />
          </div>

          {tab === 'daily' && (
            <SalesTrendChart
              title={`Hourly Sales Breakdown — ${selectedDate}`}
              subtitle="Sales performance across bakery opening hours (06:00 – 21:00)"
              data={report?.hourlyBreakdown || []}
            />
          )}

          {tab === 'monthly' && (
            <SalesTrendChart
              title={`Daily Sales Trend — ${report?.monthName || monthLabel} ${selectedYear}`}
              subtitle="Click any day bar to open that day's itemized bills"
              data={report?.dailyBreakdown || []}
              onBarClick={(bar) => {
                setSelectedDate(bar.dateStr);
                setTab('daily');
              }}
            />
          )}

          {tab === 'yearly' && (
            <SalesTrendChart
              title={`Monthly Sales Trend — ${selectedYear}`}
              subtitle="Click any month bar to drill down into that month's daily report"
              data={report?.monthlyBreakdown || []}
              onBarClick={(bar) => {
                handleMonthChange(bar.month);
                setTab('monthly');
              }}
            />
          )}
        </>
      )}

      {/* Tab 2: Category Performance & Payment Methods */}
      {sectionTab === 'breakdown' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '16px',
          }}
        >
          <SalesBreakdownTable
            title={t('categoryPerformance')}
            rows={report?.categoryBreakdown || []}
            columns={[
              { key: 'category', label: 'Category' },
              { key: 'quantity', label: 'Qty', align: 'right' },
              { key: 'revenue', label: 'Revenue', type: 'currency', align: 'right' },
            ]}
          />

          <SalesBreakdownTable
            title={t('paymentMethods')}
            rows={report?.paymentBreakdown || []}
            columns={[
              { key: 'method', label: 'Payment Mode' },
              { key: 'count', label: 'Bills', align: 'right' },
              { key: 'amount', label: 'Collected', type: 'currency', align: 'right' },
            ]}
          />
        </div>
      )}

      {/* Tab 3: Top Selling Products */}
      {sectionTab === 'products' && (
        <SalesBreakdownTable
          title={t('topSellingItems')}
          rows={report?.topProducts || []}
          columns={[
            {
              key: 'name',
              label: 'Item',
              render: (row) => (
                <div>
                  <div style={{ fontWeight: 600 }}>{row.name}</div>
                  {row.tamilName && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--espresso-muted)' }}>
                      {row.tamilName}
                    </div>
                  )}
                </div>
              ),
            },
            { key: 'category', label: 'Category' },
            { key: 'quantity', label: 'Units Sold', align: 'right' },
            { key: 'revenue', label: 'Sales Value', type: 'currency', align: 'right' },
          ]}
        />
      )}

      {/* Tab 4: Period Drilldown Tables */}
      {sectionTab === 'bills' && tab === 'daily' && (
        <SalesBreakdownTable
          title={`Bills Issued on ${selectedDate}`}
          rows={report?.bills || []}
          emptyMessage="No bills issued on this date."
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
            { key: 'customerName', label: 'Customer' },
            {
              key: 'items',
              label: 'Items',
              align: 'right',
              render: (row) => row.items?.reduce((s, i) => s + i.quantity, 0) || 0,
            },
            { key: 'paymentMethod', label: 'Pay Mode' },
            { key: 'netTotal', label: 'Net Total', type: 'currency', align: 'right' },
            {
              key: 'actions',
              label: 'Dot-Matrix Bill',
              align: 'right',
              render: (row) => (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                  onClick={() => onShowReceipt(row)}
                >
                  <Printer size={13} /> Print
                </button>
              ),
            },
          ]}
        />
      )}

      {sectionTab === 'bills' && tab === 'monthly' && (
        <SalesBreakdownTable
          title={`Day-by-Day Sales Table — ${report?.monthName || monthLabel} ${selectedYear}`}
          rows={(report?.dailyBreakdown || []).filter((d) => d.bills > 0)}
          onRowClick={(row) => {
            setSelectedDate(row.dateStr);
            setTab('daily');
          }}
          columns={[
            {
              key: 'dateStr',
              label: 'Date',
              render: (row) => <strong>{row.dateStr}</strong>,
            },
            { key: 'bills', label: 'Total Bills', align: 'right' },
            { key: 'itemsSold', label: 'Items Sold', align: 'right' },
            { key: 'sales', label: 'Day Revenue', type: 'currency', align: 'right' },
          ]}
        />
      )}

      {sectionTab === 'bills' && tab === 'yearly' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <SalesBreakdownTable
            title={`Month-by-Month Summary — ${selectedYear}`}
            rows={report?.monthlyBreakdown || []}
            onRowClick={(row) => {
              handleMonthChange(row.month);
              setTab('monthly');
            }}
            columns={[
              {
                key: 'label',
                label: 'Month',
                render: (row) => <strong>{row.label}</strong>,
              },
              { key: 'bills', label: 'Total Bills', align: 'right' },
              { key: 'itemsSold', label: 'Items Sold', align: 'right' },
              { key: 'sales', label: 'Month Revenue', type: 'currency', align: 'right' },
            ]}
          />

          <SalesBreakdownTable
            title="Multi-Year Bakery Sales Comparison"
            rows={report?.yearlyComparison || []}
            onRowClick={(row) => handleYearChange(row.year)}
            columns={[
              {
                key: 'year',
                label: 'Year',
                render: (row) => <strong>{row.year}</strong>,
              },
              { key: 'bills', label: 'Total Bills', align: 'right' },
              { key: 'itemsSold', label: 'Items Sold', align: 'right' },
              { key: 'sales', label: 'Annual Revenue', type: 'currency', align: 'right' },
            ]}
          />
        </div>
      )}
    </div>
  );
}
