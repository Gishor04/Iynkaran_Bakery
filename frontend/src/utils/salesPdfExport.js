import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BAKERY_INFO, formatCurrency, formatDateTime } from './formatters';

export function downloadSalesReportPdf({
  tab,
  selectedDate,
  selectedYear,
  monthLabel,
  dateSnapshot,
  report,
}) {
  if (!report) return;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(15, 37, 74); // Dark Blue
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(17);
  doc.setFont('helvetica', 'bold');
  doc.text(BAKERY_INFO.englishName, 14, 12);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `${BAKERY_INFO.englishAddress}  |  Tel: ${BAKERY_INFO.phone}  |  Reg: ${BAKERY_INFO.regNo}`,
    14,
    19
  );

  const periodTitle =
    tab === 'daily'
      ? `Daily Sales Report (${selectedDate})`
      : tab === 'monthly'
      ? `Monthly Sales Report (${report.monthName || monthLabel} ${selectedYear})`
      : `Yearly Sales Report (${selectedYear})`;

  doc.setTextColor(14, 30, 58);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(periodTitle, 14, 38);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${formatDateTime(new Date())}`, 14, 44);

  let cursorY = 49;

  // Snapshot Summary Table (Day / Month / Year for selected date)
  if (dateSnapshot) {
    autoTable(doc, {
      startY: cursorY,
      head: [['Selected Period', 'Date / Scope', 'Total Bills', 'Items Sold', 'Total Sales (LKR)']],
      body: [
        [
          'Selected Day',
          dateSnapshot.date,
          String(dateSnapshot.daySummary?.totalBills || 0),
          String(dateSnapshot.daySummary?.totalItemsSold || 0),
          formatCurrency(dateSnapshot.daySummary?.totalSales),
        ],
        [
          'Selected Month',
          `${dateSnapshot.monthName} ${dateSnapshot.year}`,
          String(dateSnapshot.monthSummary?.totalBills || 0),
          String(dateSnapshot.monthSummary?.totalItemsSold || 0),
          formatCurrency(dateSnapshot.monthSummary?.totalSales),
        ],
        [
          'Selected Year',
          String(dateSnapshot.year),
          String(dateSnapshot.yearSummary?.totalBills || 0),
          String(dateSnapshot.yearSummary?.totalItemsSold || 0),
          formatCurrency(dateSnapshot.yearSummary?.totalSales),
        ],
      ],
      theme: 'grid',
      headStyles: { fillColor: [15, 37, 74], textColor: [255, 255, 255], fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5, textColor: [14, 30, 58] },
      columnStyles: { 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' } },
      margin: { left: 14, right: 14 },
    });
    cursorY = doc.lastAutoTable.finalY + 7;
  }

  // Category Performance
  if (report.categoryBreakdown?.length > 0) {
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Category Performance', 14, cursorY);
    autoTable(doc, {
      startY: cursorY + 3,
      head: [['Category', 'Units Sold', 'Revenue (LKR)']],
      body: report.categoryBreakdown.map((c) => [
        c.category,
        String(c.quantity),
        formatCurrency(c.revenue),
      ]),
      theme: 'striped',
      headStyles: { fillColor: [29, 78, 216], textColor: [255, 255, 255], fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' } },
      margin: { left: 14, right: 14 },
    });
    cursorY = doc.lastAutoTable.finalY + 7;
  }

  // Top Selling Products
  if (report.topProducts?.length > 0) {
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Top Selling Bakery Items', 14, cursorY);
    autoTable(doc, {
      startY: cursorY + 3,
      head: [['Item Name', 'Category', 'Units Sold', 'Sales Value (LKR)']],
      body: report.topProducts.map((p) => [
        p.name,
        p.category,
        String(p.quantity),
        formatCurrency(p.revenue),
      ]),
      theme: 'striped',
      headStyles: { fillColor: [15, 37, 74], textColor: [255, 255, 255], fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
      columnStyles: { 2: { halign: 'right' }, 3: { halign: 'right' } },
      margin: { left: 14, right: 14 },
    });
    cursorY = doc.lastAutoTable.finalY + 7;
  }

  // Period Breakdown Table
  if (tab === 'daily' && report.bills?.length > 0) {
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`Bills Issued on ${selectedDate}`, 14, cursorY);
    autoTable(doc, {
      startY: cursorY + 3,
      head: [['Bill No', 'Date & Time', 'Customer', 'Items', 'Total (LKR)']],
      body: report.bills.map((b) => [
        b.invoiceNumber,
        formatDateTime(b.billedAt),
        b.customerName || 'Walk-in Customer',
        String(b.items?.reduce((s, i) => s + i.quantity, 0) || 0),
        formatCurrency(b.netTotal),
      ]),
      theme: 'grid',
      headStyles: { fillColor: [15, 37, 74], textColor: [255, 255, 255], fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      columnStyles: { 3: { halign: 'right' }, 4: { halign: 'right' } },
      margin: { left: 14, right: 14 },
    });
  } else if (tab === 'monthly' && report.dailyBreakdown?.length > 0) {
    const activeRows = report.dailyBreakdown.filter((d) => d.bills > 0);
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`Day-by-Day Sales (${report.monthName || monthLabel} ${selectedYear})`, 14, cursorY);
    autoTable(doc, {
      startY: cursorY + 3,
      head: [['Date', 'Total Bills', 'Items Sold', 'Day Revenue (LKR)']],
      body: activeRows.map((d) => [
        d.dateStr,
        String(d.bills),
        String(d.itemsSold),
        formatCurrency(d.sales),
      ]),
      theme: 'grid',
      headStyles: { fillColor: [15, 37, 74], textColor: [255, 255, 255], fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
      margin: { left: 14, right: 14 },
    });
  } else if (tab === 'yearly' && report.monthlyBreakdown?.length > 0) {
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`Month-by-Month Summary (${selectedYear})`, 14, cursorY);
    autoTable(doc, {
      startY: cursorY + 3,
      head: [['Month', 'Total Bills', 'Items Sold', 'Month Revenue (LKR)']],
      body: report.monthlyBreakdown.map((m) => [
        m.label,
        String(m.bills),
        String(m.itemsSold),
        formatCurrency(m.sales),
      ]),
      theme: 'grid',
      headStyles: { fillColor: [15, 37, 74], textColor: [255, 255, 255], fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
      columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
      margin: { left: 14, right: 14 },
    });
  }

  const fileName =
    tab === 'daily'
      ? `Inkaran-Bakery-Daily-Sales-${selectedDate}.pdf`
      : tab === 'monthly'
      ? `Inkaran-Bakery-Monthly-Sales-${selectedYear}-${String(report.month || '').padStart(2, '0')}.pdf`
      : `Inkaran-Bakery-Yearly-Sales-${selectedYear}.pdf`;

  doc.save(fileName);
}
