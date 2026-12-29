import { BAKERY_INFO, formatDateTime } from './formatters';

function padRight(str, len) {
  const s = String(str ?? '');
  return s.length >= len ? s.slice(0, len) : s + ' '.repeat(len - s.length);
}

function padLeft(str, len) {
  const s = String(str ?? '');
  return s.length >= len ? s.slice(0, len) : ' '.repeat(len - s.length) + s;
}

function centerLine(str, width) {
  const s = String(str ?? '').trim();
  if (s.length >= width) return s.slice(0, width);
  const left = Math.floor((width - s.length) / 2);
  return ' '.repeat(left) + s;
}

function twoColLine(left, right, width) {
  const l = String(left ?? '');
  const r = String(right ?? '');
  const space = Math.max(1, width - l.length - r.length);
  return l + ' '.repeat(space) + r;
}

export function moneyNum(val) {
  return (Number(val) || 0).toFixed(2);
}

/**
 * Plain-text receipt formatted for 42-column .TXT download / clipboard copy.
 */
export function buildDotMatrixReceiptText(bill, { includeFooter = true } = {}) {
  const width = 42;
  const eq = '='.repeat(width);
  const dash = '-'.repeat(width);
  const lines = [];

  lines.push(eq);
  lines.push(centerLine(BAKERY_INFO.englishName, width));
  lines.push(centerLine(BAKERY_INFO.englishAddress, width));
  lines.push(centerLine(`Tel: ${BAKERY_INFO.phone}`, width));
  lines.push(centerLine(`Reg: ${BAKERY_INFO.regNo}`, width));
  lines.push(eq);

  lines.push(`Bill No : ${bill.invoiceNumber}`);
  lines.push(`Date    : ${formatDateTime(bill.billedAt)}`);
  lines.push(`Customer: ${bill.customerName || 'Walk-in'}`);
  if (bill.customerPhone) {
    lines.push(`Phone   : ${bill.customerPhone}`);
  }
  lines.push(
    twoColLine(
      `Counter: ${bill.cashierName || 'Counter 01'}`,
      `Pay: ${bill.paymentMethod || 'Cash'}`,
      width
    )
  );
  lines.push(dash);
  lines.push(`${padRight('ITEM', 19)} ${padLeft('QTY', 4)} ${padLeft('RATE', 7)} ${padLeft('AMT', 9)}`);
  lines.push(dash);

  for (const item of bill.items || []) {
    const itemName = String(item.name || '');
    if (itemName.length > 19) {
      lines.push(itemName.slice(0, width));
      lines.push(
        `${padRight('  ' + itemName.slice(19, 36), 19)} ${padLeft(item.quantity, 4)} ${padLeft(moneyNum(item.unitPrice), 7)} ${padLeft(moneyNum(item.lineTotal), 9)}`
      );
    } else {
      lines.push(
        `${padRight(itemName, 19)} ${padLeft(item.quantity, 4)} ${padLeft(moneyNum(item.unitPrice), 7)} ${padLeft(moneyNum(item.lineTotal), 9)}`
      );
    }
  }

  lines.push(dash);
  if (Number(bill.discountAmount) > 0) {
    lines.push(twoColLine('Subtotal (LKR)', `Rs. ${moneyNum(bill.subtotal)}`, width));
    lines.push(twoColLine('Discount', `-Rs. ${moneyNum(bill.discountAmount)}`, width));
  }
  lines.push(twoColLine('TOTAL AMOUNT (LKR)', `Rs. ${moneyNum(bill.netTotal)}`, width));
  lines.push(eq);

  lines.push(twoColLine('Payment Mode', bill.paymentMethod || 'Cash', width));
  lines.push(twoColLine('Cash Received', `Rs. ${moneyNum(bill.cashReceived)}`, width));
  lines.push(twoColLine('Balance / Change', `Rs. ${moneyNum(bill.balance)}`, width));

  lines.push(dash);
  lines.push(centerLine('Thank You for Visiting Inkaran Bakery!', width));
  lines.push(centerLine('Freshly Baked Daily - Come Again!', width));
  lines.push(eq);
  if (includeFooter) {
    lines.push(centerLine('POWERED BY AVENTRIX SOLUTIONS', width));
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * High-contrast monochrome thermal CSS shared by both the receipt preview modal
 * and the hidden XP-80T print iframe so fonts, crest, and alignment stay large & razor-sharp.
 */
export const THERMAL_RECEIPT_CSS = `
  .receipt-sheet {
    width: 72mm;
    max-width: 100%;
    margin: 0 auto;
    padding: 4px 2px;
    background: #ffffff;
    color: #000000;
    font-family: Arial, 'Segoe UI', Helvetica, sans-serif;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.38;
    font-variant-numeric: tabular-nums;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .receipt-sheet * {
    box-sizing: border-box;
    color: #000000;
  }
  .receipt-brand-box {
    border: 2px solid #000000;
    border-radius: 4px;
    padding: 7px 6px 6px;
    text-align: center;
    background: #ffffff;
    margin-bottom: 6px;
  }
  .receipt-brand-top {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding-bottom: 5px;
    border-bottom: 1.5px solid #000000;
    margin-bottom: 5px;
  }
  .receipt-crest-svg {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    display: block;
  }
  .receipt-brand-titles {
    text-align: left;
  }
  .receipt-tamil-title {
    font-size: 15px;
    font-weight: 900;
    line-height: 1.2;
  }
  .receipt-english-title {
    font-size: 18px;
    font-weight: 900;
    letter-spacing: 0.04em;
    line-height: 1.15;
  }
  .receipt-address {
    font-size: 12px;
    font-weight: 700;
    line-height: 1.3;
  }
  .receipt-phones {
    font-size: 12.5px;
    font-weight: 900;
    line-height: 1.35;
    margin-top: 2px;
  }
  .receipt-reg {
    font-size: 11px;
    font-weight: 700;
    margin-top: 1px;
  }
  .receipt-meta {
    padding: 5px 0;
    border-bottom: 2px dashed #000000;
    font-size: 12.5px;
    font-weight: 700;
  }
  .receipt-meta-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 2px;
  }
  .receipt-meta-label {
    font-weight: 700;
    white-space: nowrap;
  }
  .receipt-meta-val {
    font-weight: 800;
    text-align: right;
    word-break: break-word;
  }
  .receipt-items-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 4px;
    border-bottom: 2px solid #000000;
  }
  .receipt-items-table thead th {
    font-size: 11.5px;
    font-weight: 900;
    text-transform: uppercase;
    padding: 5px 2px;
    border-bottom: 1.8px solid #000000;
    text-align: left;
  }
  .receipt-items-table thead th.num,
  .receipt-items-table tbody td.num {
    text-align: right;
    white-space: nowrap;
  }
  .receipt-items-table tbody td {
    font-size: 13px;
    font-weight: 700;
    padding: 5px 2px;
    vertical-align: top;
    border-bottom: 1px dashed #999999;
  }
  .receipt-items-table tbody tr:last-child td {
    border-bottom: none;
  }
  .receipt-item-name {
    word-break: break-word;
    padding-right: 4px;
  }
  .receipt-summary {
    padding-top: 6px;
  }
  .receipt-sum-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 3px;
  }
  .receipt-grand-total {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 16.5px;
    font-weight: 900;
    padding: 6px 0;
    margin: 4px 0 6px;
    border-top: 2px solid #000000;
    border-bottom: 2px solid #000000;
  }
  .receipt-cash-box {
    border: 1.8px solid #000000;
    border-radius: 3px;
    padding: 5px 7px;
    margin-bottom: 7px;
  }
  .receipt-cash-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13.5px;
    font-weight: 800;
    margin-bottom: 3px;
  }
  .receipt-change-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 15.5px;
    font-weight: 900;
    padding-top: 4px;
    border-top: 1.5px dashed #000000;
  }
  .receipt-footer {
    text-align: center;
    border-top: 2px dashed #000000;
    padding-top: 6px;
    font-size: 12px;
    font-weight: 800;
    line-height: 1.4;
  }
  .receipt-powered-hr {
    border: none;
    border-top: 1.5px dashed #000000;
    margin: 7px 0 6px;
  }
  .receipt-powered-by {
    text-align: center;
    white-space: nowrap;
    line-height: 1.3;
    padding-bottom: 2px;
  }
  .receipt-powered-label {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .receipt-powered-brand {
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
`;

export function estimateReceiptHeightMm(bill) {
  const items = bill?.items || [];
  let itemMm = 0;
  for (const item of items) {
    const nameLen = String(item.name || '').length;
    const wrappedLines = Math.max(1, Math.ceil(nameLen / 16));
    itemMm += wrappedLines * 5.8 + 3;
  }
  const extraPhoneMm = bill?.customerPhone ? 6 : 0;
  const discountMm = Number(bill?.discountAmount) > 0 ? 11 : 0;
  return Math.max(152, Math.ceil(136 + itemMm + extraPhoneMm + discountMm));
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Prints the rendered thermal receipt sheet via an isolated hidden iframe with explicit
 * 80mm x <height>mm @page dimensions for Windows POS80 / Xprinter XP-80T drivers.
 */
export function printThermalReceipt(bill, receiptElement = null) {
  const targetEl = receiptElement || document.getElementById('thermal-receipt-sheet');
  const receiptHtml = targetEl
    ? targetEl.outerHTML
    : `<pre>${escapeHtml(buildDotMatrixReceiptText(bill))}</pre>`;
  const heightMm = estimateReceiptHeightMm(bill);

  const existing = document.getElementById('inkaran-print-iframe');
  if (existing) existing.remove();

  const iframe = document.createElement('iframe');
  iframe.id = 'inkaran-print-iframe';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) return;

  doc.open();
  doc.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(bill?.invoiceNumber || 'Receipt')}</title>
  <style>
    @page {
      size: 80mm ${heightMm}mm;
      margin: 2mm 4mm 4mm 4mm;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 72mm;
      background: #ffffff;
      color: #000000;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    ${THERMAL_RECEIPT_CSS}
  </style>
</head>
<body>
  ${receiptHtml}
</body>
</html>`);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      window.print();
    }
  }, 80);
}

export function downloadDotMatrixTextFile(bill) {
  const text = buildDotMatrixReceiptText(bill);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${bill.invoiceNumber}-receipt-76mm.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
