const express = require('express');
const multer = require('multer');
const { Product, PRODUCT_CATEGORIES } = require('../models/Product');
const { validateProductPayload } = require('../middleware/validateRequest');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const { parseExcelBuffer, parsePdfBuffer } = require('../utils/productImportParser');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

function generateAutoSku(category = '') {
  const prefixMap = {
    'Bread & Buns': 'BRD',
    'Pastries & Savories': 'PAS',
    Cakes: 'CAK',
    'Cookies & Biscuits': 'COK',
    Beverages: 'BEV',
  };
  const prefix = prefixMap[category] || 'ITM';
  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase();
  return `${prefix}-${suffix}`;
}

// GET /api/products/categories
router.get('/categories', requireAuth, (_req, res) => {
  res.json({ success: true, data: PRODUCT_CATEGORIES });
});

// GET /api/products
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { category, search, availableOnly } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (availableOnly === 'true') {
      filter.isAvailable = true;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { tamilName: regex }, { sku: regex }];
    }

    const products = await Product.find(filter).sort({ category: 1, name: 1 });
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
});

// POST /api/products/import-parse (Admin only — parse uploaded Excel or PDF into editable fields)
router.post(
  '/import-parse',
  requireAuth,
  requireAdmin,
  upload.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Please upload an Excel or PDF file.' });
      }

      const nameLower = String(req.file.originalname || '').toLowerCase();
      const mimeLower = String(req.file.mimetype || '').toLowerCase();

      let parsedProducts = [];
      if (nameLower.endsWith('.pdf') || mimeLower.includes('pdf')) {
        parsedProducts = await parsePdfBuffer(req.file.buffer);
      } else if (
        nameLower.endsWith('.xlsx') ||
        nameLower.endsWith('.xls') ||
        nameLower.endsWith('.csv') ||
        mimeLower.includes('spreadsheet') ||
        mimeLower.includes('excel') ||
        mimeLower.includes('csv')
      ) {
        parsedProducts = parseExcelBuffer(req.file.buffer);
      } else {
        return res.status(400).json({
          success: false,
          message: 'Unsupported file type. Please upload .xlsx, .xls, .csv, or .pdf.',
        });
      }

      if (parsedProducts.length === 0) {
        return res.status(400).json({
          success: false,
          message:
            'No product rows could be detected in this file. Check column headers (Name, Category, Price, Unit).',
        });
      }

      res.json({
        success: true,
        data: {
          fileName: req.file.originalname,
          count: parsedProducts.length,
          products: parsedProducts,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/products/bulk (Admin only — save reviewed imported products)
router.post('/bulk', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { products } = req.body;
    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ success: false, message: 'No products provided to save.' });
    }

    let createdCount = 0;
    let updatedCount = 0;
    const saved = [];

    for (const item of products) {
      if (!item.name || !String(item.name).trim()) continue;
      const providedSku = item.sku ? String(item.sku).trim().toUpperCase() : '';
      const category = PRODUCT_CATEGORIES.includes(item.category) ? item.category : 'Bread & Buns';
      const sku = providedSku || generateAutoSku(category);
      const payload = {
        name: String(item.name).trim(),
        tamilName: item.tamilName ? String(item.tamilName).trim() : '',
        sku,
        category,
        price: Math.max(0, Number(item.price) || 0),
        unit: item.unit ? String(item.unit).trim() : 'pc',
        image: item.image ? String(item.image).trim() : '/images/products/buns.jpg',
        stock: Math.max(0, Number(item.stock) || 0),
        minStock: Math.max(0, Number(item.minStock) || 10),
        isAvailable: item.isAvailable !== false,
      };

      const existing = providedSku ? await Product.findOne({ sku: providedSku }) : null;
      if (existing) {
        const updated = await Product.findByIdAndUpdate(existing._id, payload, {
          new: true,
          runValidators: true,
        });
        updatedCount += 1;
        saved.push(updated);
      } else {
        const created = await Product.create(payload);
        createdCount += 1;
        saved.push(created);
      }
    }

    res.status(201).json({
      success: true,
      data: { createdCount, updatedCount, products: saved },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/products (Admin only)
router.post('/', requireAuth, requireAdmin, validateProductPayload, async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.sku || !String(payload.sku).trim()) {
      payload.sku = generateAutoSku(payload.category);
    } else {
      payload.sku = String(payload.sku).trim().toUpperCase();
    }
    const product = await Product.create(payload);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id (Admin only — prevents non-admins from changing prices)
router.put('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.sku !== undefined && !String(payload.sku).trim()) {
      delete payload.sku;
    }
    const product = await Product.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id (Admin only)
router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
