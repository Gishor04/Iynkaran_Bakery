const express = require('express');
const Bill = require('../models/Bill');
const { Product } = require('../models/Product');
const { validateBillPayload } = require('../middleware/validateRequest');

const router = express.Router();

const TZ_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function getLocalDateParts(date = new Date()) {
  const shifted = new Date(date.getTime() + TZ_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return { year, month, day, ymd: `${year}${month}${day}` };
}

async function generateInvoiceNumber(billedAt) {
  const { ymd } = getLocalDateParts(billedAt);
  const prefix = `IB-${ymd}-`;
  const lastBill = await Bill.findOne({ invoiceNumber: new RegExp(`^${prefix}`) })
    .sort({ invoiceNumber: -1 })
    .select('invoiceNumber')
    .lean();

  let seq = 1;
  if (lastBill && lastBill.invoiceNumber) {
    const parts = lastBill.invoiceNumber.split('-');
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(lastSeq)) {
      seq = lastSeq + 1;
    }
  }
  return `${prefix}${String(seq).padStart(4, '0')}`;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/bills
router.get('/', async (req, res, next) => {
  try {
    const { search, paymentMethod, startDate, endDate, limit = 100, page } = req.query;
    const filter = {};

    if (paymentMethod && paymentMethod !== 'All') {
      filter.paymentMethod = paymentMethod;
    }
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { invoiceNumber: regex },
        { customerName: regex },
        { customerPhone: regex },
      ];
    }
    if (startDate || endDate) {
      filter.billedAt = {};
      if (startDate) {
        filter.billedAt.$gte = new Date(`${startDate}T00:00:00.000+05:30`);
      }
      if (endDate) {
        filter.billedAt.$lte = new Date(`${endDate}T23:59:59.999+05:30`);
      }
    }

    const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
    const hasPagination = page !== undefined && page !== '';

    if (hasPagination) {
      const total = await Bill.countDocuments(filter);
      const totalPages = Math.max(1, Math.ceil(total / safeLimit));
      const safePage = Math.min(Math.max(parseInt(page, 10) || 1, 1), totalPages);
      const skip = (safePage - 1) * safeLimit;

      const bills = await Bill.find(filter)
        .sort({ billedAt: -1 })
        .skip(skip)
        .limit(safeLimit);

      return res.json({
        success: true,
        data: bills,
        pagination: {
          page: safePage,
          limit: safeLimit,
          total,
          totalPages,
        },
      });
    }

    const bills = await Bill.find(filter)
      .sort({ billedAt: -1 })
      .limit(safeLimit);

    res.json({ success: true, data: bills });
  } catch (err) {
    next(err);
  }
});

// GET /api/bills/:id
router.get('/:id', async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found.' });
    }
    res.json({ success: true, data: bill });
  } catch (err) {
    next(err);
  }
});

// POST /api/bills
router.post('/', validateBillPayload, async (req, res, next) => {
  try {
    const {
      items,
      cashReceived = 0,
      customerName = 'Walk-in Customer',
      customerPhone = '',
      cashierName,
      notes = '',
      billedAt,
    } = req.body;

    const resolvedCashier =
      (cashierName && cashierName.trim()) ||
      (req.user && req.user.fullName) ||
      'Counter 01';

    const normalizedItems = items.map((item) => {
      const qty = Number(item.quantity);
      const price = Number(item.unitPrice);
      return {
        productId: item.productId || undefined,
        name: String(item.name).trim(),
        tamilName: item.tamilName ? String(item.tamilName).trim() : '',
        category: item.category ? String(item.category).trim() : 'Bread & Buns',
        unit: item.unit ? String(item.unit).trim() : 'pc',
        quantity: qty,
        unitPrice: price,
        lineTotal: Math.round(qty * price * 100) / 100,
      };
    });

    const subtotal = normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const discountAmount = 0;
    const netTotal = Math.round(subtotal * 100) / 100;
    const paymentMethod = 'Cash';
    const paidAmount = Number(cashReceived) > 0 ? Number(cashReceived) : netTotal;
    const balance = Math.max(0, Math.round((paidAmount - netTotal) * 100) / 100);

    const billDate = billedAt ? new Date(billedAt) : new Date();
    const invoiceNumber = await generateInvoiceNumber(billDate);

    const bill = await Bill.create({
      invoiceNumber,
      items: normalizedItems,
      subtotal,
      discountType: 'flat',
      discountValue: 0,
      discountAmount,
      netTotal,
      paymentMethod,
      cashReceived: paidAmount,
      balance,
      customerName: customerName.trim() || 'Walk-in Customer',
      customerPhone: customerPhone.trim(),
      cashierName: resolvedCashier,
      notes: notes.trim(),
      billedAt: billDate,
    });

    // Deduct stock for linked products without letting stock drop below zero
    for (const item of normalizedItems) {
      if (item.productId) {
        await Product.findByIdAndUpdate(item.productId, [
          {
            $set: {
              stock: { $max: [0, { $subtract: ['$stock', item.quantity] }] },
            },
          },
        ]);
      }
    }

    res.status(201).json({ success: true, data: bill });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
