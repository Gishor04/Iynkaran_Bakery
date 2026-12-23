const express = require('express');
const Bill = require('../models/Bill');
const { Product } = require('../models/Product');

const router = express.Router();

const TIMEZONE = '+05:30';
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function getTodayYMD() {
  const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return {
    year: now.getUTCFullYear(),
    month: now.getUTCMonth() + 1,
    day: now.getUTCDate(),
    dateStr: now.toISOString().slice(0, 10),
  };
}

async function aggregateSalesRange(startDate, endDate) {
  const matchStage = {
    $match: {
      billedAt: { $gte: startDate, $lte: endDate },
    },
  };

  const [summaryRes, paymentRes, categoryRes, topProductsRes] = await Promise.all([
    Bill.aggregate([
      matchStage,
      {
        $project: {
          netTotal: 1,
          discountAmount: 1,
          itemsCount: { $sum: '$items.quantity' },
        },
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$netTotal' },
          totalDiscount: { $sum: '$discountAmount' },
          totalBills: { $sum: 1 },
          totalItemsSold: { $sum: '$itemsCount' },
        },
      },
    ]),
    Bill.aggregate([
      matchStage,
      {
        $group: {
          _id: '$paymentMethod',
          amount: { $sum: '$netTotal' },
          count: { $sum: 1 },
        },
      },
      { $sort: { amount: -1 } },
    ]),
    Bill.aggregate([
      matchStage,
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.category',
          revenue: { $sum: '$items.lineTotal' },
          quantity: { $sum: '$items.quantity' },
        },
      },
      { $sort: { revenue: -1 } },
    ]),
    Bill.aggregate([
      matchStage,
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          tamilName: { $first: '$items.tamilName' },
          category: { $first: '$items.category' },
          revenue: { $sum: '$items.lineTotal' },
          quantity: { $sum: '$items.quantity' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
    ]),
  ]);

  const rawSummary = summaryRes[0] || {
    totalSales: 0,
    totalDiscount: 0,
    totalBills: 0,
    totalItemsSold: 0,
  };

  return {
    summary: {
      totalSales: Math.round(rawSummary.totalSales * 100) / 100,
      totalDiscount: Math.round(rawSummary.totalDiscount * 100) / 100,
      totalBills: rawSummary.totalBills,
      totalItemsSold: rawSummary.totalItemsSold,
      averageBillValue:
        rawSummary.totalBills > 0
          ? Math.round((rawSummary.totalSales / rawSummary.totalBills) * 100) / 100
          : 0,
    },
    paymentBreakdown: paymentRes.map((p) => ({
      method: p._id || 'Cash',
      amount: Math.round(p.amount * 100) / 100,
      count: p.count,
    })),
    categoryBreakdown: categoryRes.map((c) => ({
      category: c._id || 'Other',
      revenue: Math.round(c.revenue * 100) / 100,
      quantity: c.quantity,
    })),
    topProducts: topProductsRes.map((p) => ({
      name: p._id,
      tamilName: p.tamilName || '',
      category: p.category,
      revenue: Math.round(p.revenue * 100) / 100,
      quantity: p.quantity,
    })),
  };
}

// GET /api/analytics/overview
router.get('/overview', async (_req, res, next) => {
  try {
    const today = getTodayYMD();
    const todayStart = new Date(`${today.dateStr}T00:00:00.000${TIMEZONE}`);
    const todayEnd = new Date(`${today.dateStr}T23:59:59.999${TIMEZONE}`);

    const monthStr = String(today.month).padStart(2, '0');
    const daysInMonth = new Date(Date.UTC(today.year, today.month, 0)).getUTCDate();
    const monthStart = new Date(`${today.year}-${monthStr}-01T00:00:00.000${TIMEZONE}`);
    const monthEnd = new Date(
      `${today.year}-${monthStr}-${String(daysInMonth).padStart(2, '0')}T23:59:59.999${TIMEZONE}`
    );

    const yearStart = new Date(`${today.year}-01-01T00:00:00.000${TIMEZONE}`);
    const yearEnd = new Date(`${today.year}-12-31T23:59:59.999${TIMEZONE}`);

    const [todayAgg, monthAgg, yearAgg, lowStockProducts, totalProducts, yearsRes] =
      await Promise.all([
        aggregateSalesRange(todayStart, todayEnd),
        aggregateSalesRange(monthStart, monthEnd),
        aggregateSalesRange(yearStart, yearEnd),
        Product.find({ $expr: { $lte: ['$stock', '$minStock'] } }).select('name stock minStock unit'),
        Product.countDocuments(),
        Bill.aggregate([
          {
            $group: {
              _id: { $year: { date: '$billedAt', timezone: TIMEZONE } },
            },
          },
          { $sort: { _id: -1 } },
        ]),
      ]);

    const availableYears = yearsRes.map((y) => y._id);
    if (!availableYears.includes(today.year)) {
      availableYears.unshift(today.year);
    }

    res.json({
      success: true,
      data: {
        todayDate: today.dateStr,
        today: todayAgg.summary,
        thisMonth: monthAgg.summary,
        thisYear: yearAgg.summary,
        totalProducts,
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
        availableYears,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/analytics/by-date?date=YYYY-MM-DD
// Returns Day, Month, and Year sales summaries for any selected calendar date
router.get('/by-date', async (req, res, next) => {
  try {
    const today = getTodayYMD();
    const rawDate = String(req.query.date || today.dateStr).slice(0, 10);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate);

    const year = match ? parseInt(match[1], 10) : today.year;
    const month = match ? Math.min(12, Math.max(1, parseInt(match[2], 10))) : today.month;
    const day = match ? parseInt(match[3], 10) : today.day;
    const monthStr = String(month).padStart(2, '0');
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const clampedDay = String(Math.min(daysInMonth, Math.max(1, day))).padStart(2, '0');
    const dateStr = `${year}-${monthStr}-${clampedDay}`;

    const dayStart = new Date(`${dateStr}T00:00:00.000${TIMEZONE}`);
    const dayEnd = new Date(`${dateStr}T23:59:59.999${TIMEZONE}`);

    const monthStart = new Date(`${year}-${monthStr}-01T00:00:00.000${TIMEZONE}`);
    const monthEnd = new Date(
      `${year}-${monthStr}-${String(daysInMonth).padStart(2, '0')}T23:59:59.999${TIMEZONE}`
    );

    const yearStart = new Date(`${year}-01-01T00:00:00.000${TIMEZONE}`);
    const yearEnd = new Date(`${year}-12-31T23:59:59.999${TIMEZONE}`);

    const [dayAgg, monthAgg, yearAgg] = await Promise.all([
      aggregateSalesRange(dayStart, dayEnd),
      aggregateSalesRange(monthStart, monthEnd),
      aggregateSalesRange(yearStart, yearEnd),
    ]);

    res.json({
      success: true,
      data: {
        date: dateStr,
        year,
        month,
        monthName: MONTH_NAMES[month - 1],
        daySummary: dayAgg.summary,
        monthSummary: monthAgg.summary,
        yearSummary: yearAgg.summary,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/analytics/daily?date=YYYY-MM-DD
router.get('/daily', async (req, res, next) => {
  try {
    const today = getTodayYMD();
    const dateStr = req.query.date || today.dateStr;
    const start = new Date(`${dateStr}T00:00:00.000${TIMEZONE}`);
    const end = new Date(`${dateStr}T23:59:59.999${TIMEZONE}`);

    const [base, hourlyRes, bills] = await Promise.all([
      aggregateSalesRange(start, end),
      Bill.aggregate([
        { $match: { billedAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: { $hour: { date: '$billedAt', timezone: TIMEZONE } },
            sales: { $sum: '$netTotal' },
            bills: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Bill.find({ billedAt: { $gte: start, $lte: end } }).sort({ billedAt: -1 }),
    ]);

    const hourMap = new Map(hourlyRes.map((h) => [h._id, h]));
    const hourlyBreakdown = [];
    for (let h = 6; h <= 21; h += 1) {
      const found = hourMap.get(h);
      const label = `${String(h).padStart(2, '0')}:00`;
      hourlyBreakdown.push({
        hour: h,
        label,
        sales: found ? Math.round(found.sales * 100) / 100 : 0,
        bills: found ? found.bills : 0,
      });
    }

    res.json({
      success: true,
      data: {
        date: dateStr,
        ...base,
        hourlyBreakdown,
        bills,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/analytics/monthly?year=YYYY&month=M
router.get('/monthly', async (req, res, next) => {
  try {
    const today = getTodayYMD();
    const year = parseInt(req.query.year, 10) || today.year;
    const month = Math.min(12, Math.max(1, parseInt(req.query.month, 10) || today.month));
    const monthStr = String(month).padStart(2, '0');
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    const start = new Date(`${year}-${monthStr}-01T00:00:00.000${TIMEZONE}`);
    const end = new Date(
      `${year}-${monthStr}-${String(daysInMonth).padStart(2, '0')}T23:59:59.999${TIMEZONE}`
    );

    const [base, dailyRes] = await Promise.all([
      aggregateSalesRange(start, end),
      Bill.aggregate([
        { $match: { billedAt: { $gte: start, $lte: end } } },
        {
          $project: {
            netTotal: 1,
            day: { $dayOfMonth: { date: '$billedAt', timezone: TIMEZONE } },
            itemsCount: { $sum: '$items.quantity' },
          },
        },
        {
          $group: {
            _id: '$day',
            sales: { $sum: '$netTotal' },
            bills: { $sum: 1 },
            itemsSold: { $sum: '$itemsCount' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const dayMap = new Map(dailyRes.map((d) => [d._id, d]));
    const dailyBreakdown = [];
    let activeDays = 0;

    for (let d = 1; d <= daysInMonth; d += 1) {
      const found = dayMap.get(d);
      if (found && found.bills > 0) activeDays += 1;
      dailyBreakdown.push({
        day: d,
        label: String(d),
        dateStr: `${year}-${monthStr}-${String(d).padStart(2, '0')}`,
        sales: found ? Math.round(found.sales * 100) / 100 : 0,
        bills: found ? found.bills : 0,
        itemsSold: found ? found.itemsSold : 0,
      });
    }

    res.json({
      success: true,
      data: {
        year,
        month,
        monthName: MONTH_NAMES[month - 1],
        activeDays,
        ...base,
        dailyBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/analytics/yearly?year=YYYY
router.get('/yearly', async (req, res, next) => {
  try {
    const today = getTodayYMD();
    const year = parseInt(req.query.year, 10) || today.year;

    const start = new Date(`${year}-01-01T00:00:00.000${TIMEZONE}`);
    const end = new Date(`${year}-12-31T23:59:59.999${TIMEZONE}`);

    const [base, monthlyRes, yearlyComparisonRes] = await Promise.all([
      aggregateSalesRange(start, end),
      Bill.aggregate([
        { $match: { billedAt: { $gte: start, $lte: end } } },
        {
          $project: {
            netTotal: 1,
            month: { $month: { date: '$billedAt', timezone: TIMEZONE } },
            itemsCount: { $sum: '$items.quantity' },
          },
        },
        {
          $group: {
            _id: '$month',
            sales: { $sum: '$netTotal' },
            bills: { $sum: 1 },
            itemsSold: { $sum: '$itemsCount' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Bill.aggregate([
        {
          $project: {
            netTotal: 1,
            year: { $year: { date: '$billedAt', timezone: TIMEZONE } },
            itemsCount: { $sum: '$items.quantity' },
          },
        },
        {
          $group: {
            _id: '$year',
            sales: { $sum: '$netTotal' },
            bills: { $sum: 1 },
            itemsSold: { $sum: '$itemsCount' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const monthMap = new Map(monthlyRes.map((m) => [m._id, m]));
    const monthlyBreakdown = [];
    let activeMonths = 0;

    for (let m = 1; m <= 12; m += 1) {
      const found = monthMap.get(m);
      if (found && found.bills > 0) activeMonths += 1;
      monthlyBreakdown.push({
        month: m,
        label: MONTH_NAMES[m - 1],
        sales: found ? Math.round(found.sales * 100) / 100 : 0,
        bills: found ? found.bills : 0,
        itemsSold: found ? found.itemsSold : 0,
      });
    }

    res.json({
      success: true,
      data: {
        year,
        activeMonths,
        ...base,
        monthlyBreakdown,
        yearlyComparison: yearlyComparisonRes.map((y) => ({
          year: y._id,
          sales: Math.round(y.sales * 100) / 100,
          bills: y.bills,
          itemsSold: y.itemsSold,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
