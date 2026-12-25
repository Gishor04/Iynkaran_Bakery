export const BAKERY_INFO = {
  tamilName: 'ஐங்கரன் வெதுப்பகம்',
  englishName: 'INKARAN BAKERY',
  regNo: 'VE/BR/REV/504',
  tamilAddress: 'பருத்தித்துறை வீதி, கோப்பாய் சந்தி',
  englishAddress: 'Point Pedro Road, Kopay Junction',
  phone: '0779352917 / 0778994821',
};

export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `Rs. ${num.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCompactCurrency(amount) {
  const num = Number(amount) || 0;
  return `Rs. ${Math.round(num).toLocaleString('en-LK')}`;
}

export function formatDateTime(dateInput) {
  const d = new Date(dateInput);
  return d.toLocaleString('en-GB', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function getTodayDateInput() {
  const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}
