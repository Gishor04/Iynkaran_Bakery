/**
 * Validation helpers for product and bill payloads.
 */
function validateProductPayload(req, res, next) {
  const { name, sku, category, price } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Product name is required.' });
  }
  if (!sku || !String(sku).trim()) {
    return res.status(400).json({ success: false, message: 'Product SKU is required.' });
  }
  if (!category || !String(category).trim()) {
    return res.status(400).json({ success: false, message: 'Product category is required.' });
  }
  if (price === undefined || Number.isNaN(Number(price)) || Number(price) < 0) {
    return res.status(400).json({ success: false, message: 'Valid non-negative price is required.' });
  }
  return next();
}

function validateBillPayload(req, res, next) {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Bill must contain at least one item.' });
  }

  for (const item of items) {
    if (!item.name || Number(item.quantity) <= 0 || Number(item.unitPrice) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Each bill item must have a name, quantity > 0, and non-negative unitPrice.',
      });
    }
  }
  return next();
}

module.exports = { validateProductPayload, validateBillPayload };
