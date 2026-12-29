import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, Printer, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { useLanguage } from '../utils/i18n';
import SalesBreakdownTable from '../components/SalesBreakdownTable';

const BILLS_PER_PAGE = 15;

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push('...');
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (end < totalPages - 1) pages.push('...');
  pages.push(totalPages);
  return pages;
}

export default function BillHistoryPage({ onShowReceipt }) {
  const { t } = useLanguage();
  const containerRef = useRef(null);
  const [bills, setBills] = useState([]);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: BILLS_PER_PAGE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchBills = useCallback(
    async (targetPage = currentPage, searchQuery = appliedSearch) => {
      setLoading(true);
      setError('');
      try {
        const params = {
          page: targetPage,
          limit: BILLS_PER_PAGE,
        };
        if (searchQuery.trim()) params.search = searchQuery.trim();
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;

        const result = await api.getBillsPaginated(params);
        setBills(result.data);
        setPagination(result.pagination);
        if (result.pagination.page !== targetPage) {
          setCurrentPage(result.pagination.page);
        }
      } catch (err) {
        setError(err.message || 'Could not load bills.');
        setBills([]);
      } finally {
        setLoading(false);
      }
    },
    [currentPage, appliedSearch, startDate, endDate]
  );

  useEffect(() => {
    fetchBills(currentPage, appliedSearch);
  }, [fetchBills, currentPage, appliedSearch]);

  const scrollToTop = () => {
    const scrollContainer = containerRef.current?.closest('.page-content');
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (currentPage === 1 && trimmed === appliedSearch) {
      fetchBills(1, trimmed);
    } else {
      setCurrentPage(1);
      setAppliedSearch(trimmed);
    }
    scrollToTop();
  };

  const handleSearchChange = (e) => {
    const nextValue = e.target.value;
    setSearch(nextValue);
    if (nextValue === '' && appliedSearch !== '') {
      setCurrentPage(1);
      setAppliedSearch('');
      scrollToTop();
    }
  };

  const handleStartDateChange = (e) => {
    setStartDate(e.target.value);
    setCurrentPage(1);
    scrollToTop();
  };

  const handleEndDateChange = (e) => {
    setEndDate(e.target.value);
    setCurrentPage(1);
    scrollToTop();
  };

  const handleClearFilters = () => {
    setSearch('');
    setAppliedSearch('');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
    scrollToTop();
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages || nextPage === currentPage) {
      return;
    }
    setCurrentPage(nextPage);
    scrollToTop();
  };

  const hasActiveFilters = Boolean(search.trim() || appliedSearch || startDate || endDate);
  const startItem = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(pagination.page * pagination.limit, pagination.total);
  const pageNumbers = getPageNumbers(pagination.page, pagination.totalPages);

  return (
    <div ref={containerRef} className="bill-history-layout">
      <div className="bill-history-sticky-bar">
        <form onSubmit={handleSearchSubmit} className="card bill-history-search-form">
          <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: '11px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--espresso-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              className="input-field"
              style={{ paddingLeft: '34px', paddingRight: search ? '34px' : '12px' }}
              placeholder={t('searchBillsPlaceholder')}
              value={search}
              onChange={handleSearchChange}
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch('');
                  if (appliedSearch !== '') {
                    setCurrentPage(1);
                    setAppliedSearch('');
                    scrollToTop();
                  }
                }}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--espresso-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <input
            type="date"
            className="input-field"
            style={{ width: 'auto' }}
            value={startDate}
            onChange={handleStartDateChange}
            title="From date"
          />
          <input
            type="date"
            className="input-field"
            style={{ width: 'auto' }}
            value={endDate}
            onChange={handleEndDateChange}
            title="To date"
          />

          <button type="submit" className="btn-primary">
            {t('searchBtn')}
          </button>

          {hasActiveFilters && (
            <button type="button" className="btn-secondary" onClick={handleClearFilters}>
              {t('clear')}
            </button>
          )}
        </form>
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

      <SalesBreakdownTable
        title={
          loading
            ? 'Loading Bills...'
            : `Customer Bills (${pagination.total})`
        }
        emptyMessage={loading ? 'Loading bills...' : 'No bills found.'}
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

      {pagination.total > 0 && (
        <div className="pagination-bar">
          <div className="pagination-info">
            Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
            <strong>{pagination.total}</strong> bills
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination-controls" role="navigation" aria-label="Bills pagination">
              <button
                type="button"
                className="pagination-btn"
                disabled={pagination.page <= 1 || loading}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                <ChevronLeft size={15} />
                Prev
              </button>

              {pageNumbers.map((item, idx) =>
                item === '...' ? (
                  <span key={`ellipsis-${idx}`} className="pagination-ellipsis">
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    className={`pagination-btn${pagination.page === item ? ' active' : ''}`}
                    disabled={loading}
                    onClick={() => handlePageChange(item)}
                  >
                    {item}
                  </button>
                )
              )}

              <button
                type="button"
                className="pagination-btn"
                disabled={pagination.page >= pagination.totalPages || loading}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
