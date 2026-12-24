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

function moneyNum(val) {
  return (Number(val) || 0).toFixed(2);
}

/**
 * Generates plain-text monospace receipt formatted for 76mm / 80mm thermal roll
 * printers (42 columns, e.g. Xprinter XP-80T).
 */
export function buildDotMatrixReceiptText(bill, { includeFooter = true } = {}) {
  const width = 42;
  const eq = '='.repeat(width);
  const dash = '-'.repeat(width);
  const lines = [];

  lines.push(eq);
  lines.push(centerLine(BAKERY_INFO.englishName, width));
  lines.push(centerLine(BAKERY_INFO.englishAddress, width));
  lines.push(centerLine(`Tel: ${BAKERY_INFO.phone} | Reg: ${BAKERY_INFO.regNo}`, width));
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
