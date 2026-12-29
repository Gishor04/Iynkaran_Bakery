import { createContext, useContext, useEffect, useState } from 'react';

const LANG_STORAGE_KEY = 'inkaran_bakery_lang';

const TRANSLATIONS = {
  // TopBar & Modes
  adminMode: { en: 'Admin Mode', ta: 'நிர்வாக முறை' },
  cashierMode: { en: 'Cashier Mode', ta: 'காசாளர் முறை' },
  todayLabel: { en: 'Today', ta: 'இன்று' },
  monthLabel: { en: 'Month', ta: 'மாதம்' },
  yearLabel: { en: 'Year', ta: 'வருடம்' },
  shopBanner: { en: 'Shop Banner', ta: 'கடை பதாகை' },
  refresh: { en: 'Refresh', ta: 'புதுப்பி' },

  // Page Titles & Subtitles
  posTitle: { en: 'POS Billing', ta: 'POS பில்லிங்' },
  posSubtitle: {
    en: 'Select items, calculate balance, and print receipts on dot-matrix printer',
    ta: 'பொருட்களைத் தேர்ந்தெடுத்து, மீதியைக் கணக்கிட்டு டாட்-மேட்ரிக்ஸ் அச்சுப்பொறியில் பில் அச்சிடவும்',
  },
  reportsTitle: { en: 'Sales Reports', ta: 'விற்பனை அறிக்கைகள்' },
  reportsSubtitle: {
    en: 'Daily, monthly, and yearly revenue, top items, and bill breakdowns',
    ta: 'நாள், மாதம் மற்றும் ஆண்டு வாரியான வருமானம், அதிகம் விற்ற பொருட்கள் மற்றும் பில் விபரங்கள்',
  },
  billsTitle: { en: 'Bill History', ta: 'பில் வரலாறு' },
  billsSubtitle: {
    en: 'Search past customer bills and reprint receipts anytime',
    ta: 'பழைய வாடிக்கையாளர் பில்களைத் தேடி எப்போது வேண்டுமானாலும் மறுஅச்சு செய்யவும்',
  },
  productsTitle: { en: 'Bakery Menu & Prices', ta: 'வெதுப்பக பொருட்கள் & விலைகள்' },
  productsSubtitle: {
    en: 'Manage bakery items, photos, and pricing (Admin only for edits)',
    ta: 'வெதுப்பக பொருட்கள், படங்கள் மற்றும் விலைகளை நிர்வகிக்கவும் (மாற்றம் நிர்வாகி மட்டும்)',
  },
  accountTitle: { en: 'Account Summary', ta: 'கணக்கு சுருக்கம்' },
  accountSubtitle: {
    en: "View today's billed summary and counter bills",
    ta: 'இன்றைய பில் சுருக்கம் மற்றும் கருமபீட பில்களைப் பார்க்கவும்',
  },
  cashierAccountTitle: { en: 'Cashier Summary', ta: 'காசாளர் சுருக்கம்' },
  cashierAccountSubtitle: {
    en: "View your today's billed summary and counter bills",
    ta: 'உங்கள் இன்றைய பில் சுருக்கம் மற்றும் கருமபீட பில்களைப் பார்க்கவும்',
  },

  // Sidebar
  navPos: { en: 'POS Billing', ta: 'POS பில்லிங்' },
  navPosSub: { en: 'Counter & Bills', ta: 'கருமபீடம் & பில்கள்' },
  navReports: { en: 'Sales Reports', ta: 'விற்பனை அறிக்கை' },
  navReportsSub: { en: 'Day · Month · Year', ta: 'நாள் · மாதம் · ஆண்டு' },
  subOverview: { en: 'Overview & Trend', ta: 'சுருக்கம் & போக்கு' },
  subBreakdown: { en: 'Category & Payments', ta: 'வகை & கட்டணங்கள்' },
  subProducts: { en: 'Top Selling Items', ta: 'அதிகம் விற்றவை' },
  subBills: { en: 'Bills & Breakdown', ta: 'பில்கள் & விபரம்' },
  navBills: { en: 'Bill History', ta: 'பில் வரலாறு' },
  navBillsSub: { en: 'Reprint & Search', ta: 'மறுஅச்சு & தேடல்' },
  navProducts: { en: 'Bakery Items', ta: 'பொருட்கள்' },
  navProductsSubAdmin: { en: 'Edit Prices & Menu', ta: 'விலை & பட்டியல்' },
  navProductsSubUser: { en: 'View Menu (Read-Only)', ta: 'பட்டியல் பார்வை' },
  navAccountAdmin: { en: 'My Account', ta: 'என் கணக்கு' },
  navAccountUser: { en: 'Cashier Account', ta: 'காசாளர் கணக்கு' },
  navAccountSubAdmin: { en: 'Profile & Session', ta: 'கணக்கு சுருக்கம்' },
  navAccountSubUser: { en: 'Account Details & Bills', ta: 'விபரங்கள் & பில்கள்' },
  adminAccess: { en: 'ADMIN • Full Access', ta: 'நிர்வாகி • முழு அணுகல்' },
  userAccess: { en: 'USER • Cashier', ta: 'பயனர் • காசாளர்' },
  switchLogout: { en: 'Switch / Logout', ta: 'மாற்று / வெளியேறு' },

  // Categories
  catAll: { en: 'All', ta: 'அனைத்தும்' },
  catBread: { en: 'Bread & Buns', ta: 'பாண் & பன்' },
  catPastries: { en: 'Pastries & Savories', ta: 'பேஸ்ட்ரி & சிற்றுண்டி' },
  catCakes: { en: 'Cakes', ta: 'கேக் வகைகள்' },
  catCookies: { en: 'Cookies & Biscuits', ta: 'குக்கீஸ் & பிஸ்கட்' },
  catBeverages: { en: 'Beverages', ta: 'பானங்கள்' },

  // POS & Cart
  searchProductsPlaceholder: {
    en: 'Search bread, cake, bun, roll...',
    ta: 'பாண், கேக், பன், ரோல் தேடுக...',
  },
  available: { en: 'Available', ta: 'கிடைக்கும்' },
  unavailable: { en: 'Unavailable', ta: 'கிடைக்கவில்லை' },
  outOfStock: { en: 'Out of stock', ta: 'கையிருப்பு இல்லை' },
  stockLabel: { en: 'Stock', ta: 'கையிருப்பு' },
  customerBill: { en: 'Customer Bill', ta: 'வாடிக்கையாளர் பில்' },
  pausedLabel: { en: 'Paused', ta: 'நிறுத்தப்பட்டது' },
  pauseAndNext: { en: 'Pause & Next', ta: 'நிறுத்தி அடுத்தது' },
  clear: { en: 'Clear', ta: 'அழி' },
  customerNamePlaceholder: {
    en: 'Customer Name (optional)',
    ta: 'வாடிக்கையாளர் பெயர் (விருப்பம்)',
  },
  customerPhonePlaceholder: {
    en: 'Phone (e.g. 077...)',
    ta: 'தொலைபேசி (077...)',
  },
  readyNextCustomer: {
    en: 'Ready for Next Customer',
    ta: 'அடுத்த வாடிக்கையாளருக்குத் தயார்',
  },
  clickItemsHint: {
    en: 'Click bakery items on the left to start a bill',
    ta: 'பில் ஆரம்பிக்க இடதுபக்க பொருட்களைத் தேர்ந்தெடுக்கவும்',
  },
  cashReceivedLabel: {
    en: 'Cash Given by Customer (LKR)',
    ta: 'வாடிக்கையாளர் கொடுத்த பணம் (LKR)',
  },
  cashOnly: { en: 'Cash Only', ta: 'பணம் மட்டும்' },
  exact: { en: 'Exact', ta: 'சரியான தொகை' },
  netTotal: { en: 'Net Total', ta: 'மொத்தத் தொகை' },
  cashGivenSummary: { en: 'Cash Given', ta: 'கொடுத்த பணம்' },
  balanceChange: { en: 'Balance / Change (Return)', ta: 'திருப்பிக் கொடுக்கும் மீதி' },
  shortAmount: { en: 'Cash Short by', ta: 'குறைவான பணம்' },
  savingBill: { en: 'Saving Bill...', ta: 'பில் சேமிக்கப்படுகிறது...' },
  completePrintBill: {
    en: 'Complete & Print  Bill',
    ta: 'பில் முடித்து அச்சிடு',
  },
  pauseBillFull: {
    en: 'Pause Bill (Serve Next Customer)',
    ta: 'பில்லை நிறுத்து (அடுத்த வாடிக்கையாளர்)',
  },
  resume: { en: 'Resume', ta: 'தொடர்' },
  reprint: { en: 'Reprint', ta: 'மறுஅச்சு' },

  // Sales Reports
  dailySales: { en: 'Daily Sales', ta: 'தினசரி விற்பனை' },
  monthlySales: { en: 'Monthly Sales', ta: 'மாதாந்திர விற்பனை' },
  yearlySales: { en: 'Yearly Sales', ta: 'வருடாந்திர விற்பனை' },
  pickDate: { en: 'Pick Date:', ta: 'திகதி:' },
  downloadPdf: { en: 'Download PDF', ta: 'PDF பதிவிறக்கு' },
  daySalesCaps: { en: 'DAY SALES', ta: 'நாள் விற்பனை' },
  monthSalesCaps: { en: 'MONTH SALES', ta: 'மாத விற்பனை' },
  yearSalesCaps: { en: 'YEAR SALES', ta: 'ஆண்டு விற்பனை' },
  totalCustomerBills: { en: 'Total Customer Bills', ta: 'மொத்த பில்கள்' },
  bakeryItemsSold: { en: 'Bakery Items Sold', ta: 'விற்ற பொருட்கள்' },
  avgBillValue: { en: 'Average Bill Value', ta: 'சராசரி பில் மதிப்பு' },
  categoryPerformance: { en: 'Category Performance', ta: 'வகை வாரியான விற்பனை' },
  paymentMethods: { en: 'Payment Methods', ta: 'கட்டண முறைகள்' },
  topSellingItems: { en: 'Top Selling Bakery Items', ta: 'அதிகம் விற்பனையான பொருட்கள்' },

  // Bill History, Products & Account
  searchBillsPlaceholder: {
    en: 'Search Bill No (IB-...), Customer name or phone...',
    ta: 'பில் எண் (IB-...), பெயர் அல்லது தொலைபேசி தேடுக...',
  },
  searchBtn: { en: 'Search', ta: 'தேடு' },
  downloadTemplate: { en: 'Download Template', ta: 'மாதிரி பதிவிறக்கு' },
  uploadExcelPdf: { en: 'Upload Excel / PDF', ta: 'Excel / PDF பதிவேற்று' },
  addBakeryItem: { en: 'Add Bakery Item', ta: 'புதிய பொருள் சேர்' },
  readingFile: { en: 'Reading File...', ta: 'கோப்பு படிக்கப்படுகிறது...' },
  priceLockedAdmin: {
    en: 'Price Editing Locked (Admin Only)',
    ta: 'விலை மாற்றம் பூட்டப்பட்டது (நிர்வாகி மட்டும்)',
  },
  todaysBills: { en: "Today's Bills", ta: 'இன்றைய பில்கள்' },
  todaysTotalBilled: { en: "Today's Total Billed", ta: 'இன்றைய மொத்த பில்' },
  itemsBilledToday: { en: 'Items Billed Today', ta: 'இன்று விற்ற பொருட்கள்' },
  todaysCounterBills: { en: "Today's Counter Bills", ta: 'இன்றைய கருமபீட பில்கள்' },
};

const CATEGORY_KEY_MAP = {
  All: 'catAll',
  'Bread & Buns': 'catBread',
  'Pastries & Savories': 'catPastries',
  Cakes: 'catCakes',
  'Cookies & Biscuits': 'catCookies',
  Beverages: 'catBeverages',
};

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (key, fallback) => fallback || key,
  tCategory: (cat) => cat,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
  }, [lang]);

  const setLang = (nextLang) => {
    setLangState(nextLang === 'ta' ? 'ta' : 'en');
  };

  const t = (key, fallback) => {
    const entry = TRANSLATIONS[key];
    if (!entry) return fallback || key;
    return entry[lang] || entry.en || fallback || key;
  };

  const tCategory = (category) => {
    const key = CATEGORY_KEY_MAP[category];
    return key ? t(key, category) : category;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, tCategory }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
