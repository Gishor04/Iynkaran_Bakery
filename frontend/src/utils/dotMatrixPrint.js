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
 * Generates plain-text monospace receipt formatted specifically for Dot-Matrix printers:
 * - '42': 76mm continuous roll (e.g. Epson TM-U220 dot-matrix)
 * - '80': 80-column tractor-feed / half-A4 (e.g. Epson LX-310 / LQ-310 dot-matrix)
 */
export function buildDotMatrixReceiptText(bill, mode = '42') {
  const width = mode === '80' ? 72 : 42;
  const eq = '='.repeat(width);
  const dash = '-'.repeat(width);
  const lines = [];

  lines.push(eq);
  lines.push(centerLine(BAKERY_INFO.englishName, width));
  lines.push(centerLine(BAKERY_INFO.englishAddress, width));
  lines.push(centerLine(`Tel: ${BAKERY_INFO.phone} | Reg: ${BAKERY_INFO.regNo}`, width));
  lines.push(eq);

  if (mode === '80') {
    lines.push(twoColLine(`Bill No : ${bill.invoiceNumber}`, `Date: ${formatDateTime(bill.billedAt)}`, width));
    lines.push(
      twoColLine(
        `Customer: ${bill.customerName || 'Walk-in'}${bill.customerPhone ? ` (${bill.customerPhone})` : ''}`,
        `Counter: ${bill.cashierName || 'Counter 01'} | Pay: ${bill.paymentMethod}`,
        width
      )
    );
    lines.push(dash);
    lines.push(
      `${padRight('ITEM DESCRIPTION', 34)} ${padLeft('QTY', 6)} ${padLeft('RATE', 13)} ${padLeft('AMOUNT', 16)}`
    );
    lines.push(dash);

    for (const item of bill.items || []) {
      const name = `${item.name}`;
      lines.push(
        `${padRight(name, 34)} ${padLeft(item.quantity, 6)} ${padLeft(moneyNum(item.unitPrice), 13)} ${padLeft(moneyNum(item.lineTotal), 16)}`
      );
    }
  } else {
    lines.push(`Bill No : ${bill.invoiceNumber}`);
    lines.push(`Date    : ${formatDateTime(bill.billedAt)}`);
    lines.push(`Customer: ${bill.customerName || 'Walk-in'}`);
    if (bill.customerPhone) {
      lines.push(`Phone   : ${bill.customerPhone}`);
    }
    lines.push(twoColLine(`Counter: ${bill.cashierName || 'Counter 01'}`, `Pay: ${bill.paymentMethod}`, width));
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
  }

  lines.push(dash);
  lines.push(twoColLine('TOTAL AMOUNT (LKR)', `Rs. ${moneyNum(bill.netTotal)}`, width));
  lines.push(eq);

  lines.push(twoColLine('Payment Mode', 'Cash', width));
  lines.push(twoColLine('Cash Received', `Rs. ${moneyNum(bill.cashReceived)}`, width));
  lines.push(twoColLine('Balance / Change', `Rs. ${moneyNum(bill.balance)}`, width));

  lines.push(dash);
  lines.push(centerLine('Thank You for Visiting Inkaran Bakery!', width));
  lines.push(centerLine('Freshly Baked Daily - Come Again!', width));
  lines.push(eq);
  lines.push('');

  return lines.join('\n');
}

export function downloadDotMatrixTextFile(bill, mode = '42') {
  const text = buildDotMatrixReceiptText(bill, mode);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${bill.invoiceNumber}-dotmatrix.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
