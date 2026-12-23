const XLSX = require('xlsx');
const { PRODUCT_CATEGORIES } = require('../models/Product');

async function extractPdfLines(buffer) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    disableWorker: true,
  });
  const doc = await loadingTask.promise;
  const allLines = [];

  for (let p = 1; p <= doc.numPages; p += 1) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    // Group text items by rounded Y coordinate (rows) and sort left-to-right (X)
    const rowBuckets = new Map();
    for (const item of content.items) {
      const text = String(item.str || '').trim();
      if (!text) continue;
      const y = Math.round((item.transform?.[5] || 0) / 3) * 3;
      const x = item.transform?.[4] || 0;
      if (!rowBuckets.has(y)) rowBuckets.set(y, []);
      rowBuckets.get(y).push({ x, text });
    }

    const sortedYs = Array.from(rowBuckets.keys()).sort((a, b) => b - a);
    for (const y of sortedYs) {
      const cells = rowBuckets.get(y).sort((a, b) => a.x - b.x);
      // Join wide column gaps with ' | ' so multi-column PDF tables parse accurately
      let line = '';
      let prevEndX = null;
      for (const cell of cells) {
        if (prevEndX !== null) {
          const gap = cell.x - prevEndX;
          line += gap > 14 ? ' | ' : ' ';
        }
        line += cell.text;
        prevEndX = cell.x + cell.text.length * 4.5;
      }
      if (line.trim()) allLines.push(line.trim());
    }
  }
  return allLines;
}

function normalizeCategory(raw) {
  const val = String(raw || '').trim().toLowerCase();
  if (!val) return 'Bread & Buns';
  for (const cat of PRODUCT_CATEGORIES) {
    if (cat.toLowerCase() === val) return cat;
  }
  if (val.includes('cake') || val.includes('muffin')) return 'Cakes';
  if (val.includes('cook') || val.includes('biscuit') || val.includes('rusk') || val.includes('shortbread')) {
    return 'Cookies & Biscuits';
  }
  if (val.includes('tea') || val.includes('coffee') || val.includes('drink') || val.includes('bev')) {
    return 'Beverages';
  }
  if (
    val.includes('pastr') ||
    val.includes('savor') ||
    val.includes('roll') ||
    val.includes('samosa') ||
    val.includes('puff') ||
    val.includes('croissant') ||
    val.includes('fish')
  ) {
    return 'Pastries & Savories';
  }
  return 'Bread & Buns';
}

function guessImageForProduct(name, category) {
  const n = String(name || '').toLowerCase();
  if (n.includes('rusk')) return '/images/products/rusk-real.jpg';
  if (n.includes('roast')) return '/images/products/roast-paan.jpg';
  if (n.includes('bread') || n.includes('paan')) return '/images/products/bread.jpg';
  if (n.includes('astra') || n.includes('margarine')) return '/images/products/astra-real.jpg';
  if (n.includes('jam') && !n.includes('bun')) {
    if (n.includes('cup')) return '/images/products/jam-cup.jpg';
    if (n.includes('pineapple')) return '/images/products/pineapple-jam.jpg';
    if (n.includes('strawberry')) return '/images/products/strawberry-jam.jpg';
    if (n.includes('woodapple')) return '/images/products/woodapple-jam.jpg';
    return '/images/products/kist-exotic-jam.jpg';
  }
  if (n.includes('jam')) return '/images/products/jam-bun.jpg';
  if (n.includes('ice cream')) {
    if (n.includes('cone')) {
      return n.includes('vanilla') ? '/images/products/ice-cream-cone-vanilla.jpg' : '/images/products/ice-cream-cone-chocolate.jpg';
    }
    if (n.includes('cup')) {
      if (n.includes('chocolate')) return '/images/products/ice-cream-cup-chocolate.jpg';
      if (n.includes('fruit') || n.includes('cadju')) return '/images/products/ice-cream-cup-fruitnut.jpg';
      return '/images/products/ice-cream-cup-vanilla.jpg';
    }
    return '/images/products/ice-cream-vanilla-eh.jpg';
  }
  if (n.includes('cream soda')) return '/images/products/cream-soda-real.jpg';
  if (n.includes('cream')) return '/images/products/cream-bun.jpg';
  if (n.includes('fish') || n.includes('curry bun')) return '/images/products/fish-bun.jpg';
  if (n.includes('swiss roll')) {
    return n.includes('chocolate') ? '/images/products/chocolate-cake.jpg' : '/images/products/cbl-layer-cake.jpg';
  }
  if (n.includes('rollo')) return '/images/products/cbl-swiss-roll.jpg';
  if (n.includes('roll')) return '/images/products/chicken-roll.jpg';
  if (n.includes('samosa')) return '/images/products/samosa.jpg';
  if (n.includes('cassava') || n.includes('corn chips')) return '/images/products/cassava-chips-real.jpg';
  if (n.includes('puff') || n.includes('shilkat')) return '/images/products/egg-puff.jpg';
  if (n.includes('croissant') || n.includes('pastry')) return '/images/products/pastries.jpg';
  if (n.includes('soan papdi') || n.includes('laddu')) return '/images/products/soan-papdi-real.jpg';
  if (n.includes('pakkoda')) return '/images/products/pakkoda-real.jpg';
  if (n.includes('murukku')) return '/images/products/murukku-real.jpg';
  if (n.includes('mixture')) return '/images/products/mixture-real.jpg';
  if (n.includes('peanut')) return '/images/products/peanuts-snack-real.jpg';
  if (n.includes('maggi') || n.includes('noodle')) {
    return n.includes('chicken') ? '/images/products/maggi-chicken.jpg' : '/images/products/maggi-curry.jpg';
  }
  if (n.includes('chokobix')) return '/images/products/ritzbury-chokobix.jpg';
  if (n.includes('ritzbury') && n.includes('cashew bar')) return '/images/products/ritzbury-cashew-bar.jpg';
  if (n.includes('ritzbury') && n.includes('cashew')) return '/images/products/ritzbury-cashew.jpg';
  if (n.includes('ritzbury') && n.includes('peanut')) return '/images/products/ritzbury-peanut.jpg';
  if (n.includes('ritzbury') && n.includes('milk')) return '/images/products/ritzbury-milk.jpg';
  if (n.includes('bubbles')) return '/images/products/ritzbury-bubbles.jpg';
  if (n.includes('finger')) return '/images/products/ritzbury-fingers.jpg';
  if (n.includes('chunky')) return '/images/products/ritzbury-chunky.jpg';
  if (n.includes('pebbles')) return '/images/products/ritzbury-pebbles.jpg';
  if (n.includes('uno white')) return '/images/products/ritzbury-uno-white.jpg';
  if (n.includes('choco-mo')) return '/images/products/ritzbury-chocola.jpg';
  if (n.includes('yoghurt')) return '/images/products/chello-yogurt.jpg';
  if (n.includes('nectar')) {
    if (n.includes('smak') && n.includes('mango')) return '/images/products/smak-mango-real.jpg';
    if (n.includes('smak') && n.includes('woodapple')) return '/images/products/smak-woodapple-real.jpg';
    if (n.includes('mango')) return '/images/products/mango-nectar.jpg';
    if (n.includes('woodapple')) return '/images/products/woodapple-nectar.jpg';
    if (n.includes('aloe')) return '/images/products/aloe-vera-real.jpg';
    return '/images/products/mixfruit-nectar.jpg';
  }
  if (n.includes('pepsi')) return '/images/products/pepsi-real.jpg';
  if (n.includes('mirinda')) return '/images/products/mirinda-real.jpg';
  if (n.includes('7up')) return '/images/products/7up-real.jpg';
  if (n.includes('sting')) return '/images/products/sting-real.jpg';
  if (n.includes('ginger beer')) return '/images/products/ginger-beer-real.jpg';
  if (n.includes('zingo')) return '/images/products/zingo-real.jpg';
  if (n.includes('nestomalt')) {
    if (n.includes('tin')) return '/images/products/nestomalt-tin.jpg';
    if (n.includes('sachet')) return '/images/products/nestomalt-sachet.jpg';
    return '/images/products/nestomalt-pack.jpg';
  }
  if (n.includes('milo')) {
    return n.includes('uht') ? '/images/products/milo-uht.jpg' : '/images/products/milo-pack.jpg';
  }
  if (n.includes('nangrow')) return '/images/products/nangrow-can.jpg';
  if (n.includes('nestea')) return '/images/products/nestea-pack.jpg';
  if (n.includes('nescafe') && n.includes('3in1')) return '/images/products/nescafe-3in1.jpg';
  if (n.includes('tea') || n.includes('kahata')) return '/images/products/tea-pack-real.jpg';
  if (n.includes('ginger biscuit')) return '/images/products/ginger-biscuit-real.jpg';
  if (n.includes('red velvet') || n.includes('veg cake') || n.includes('fruit cake')) {
    return '/images/products/celebration-cake.jpg';
  }
  if (n.includes('birthday') || n.includes('ribbon') || n.includes('egg cake')) {
    return '/images/products/birthday-cake.jpg';
  }
  if (n.includes('butter cake') || n.includes('butter piece') || n.includes('adai') || n.includes('sponge')) {
    return '/images/products/butter-cake-slice.jpg';
  }
  if (n.includes('muffin')) return '/images/products/chocolate-muffin.jpg';
  if (n.includes('chocolate') && n.includes('cake')) return '/images/products/chocolate-cake.jpg';
  if (n.includes('shortbread') || n.includes('cookie') || n.includes('biscuit')) {
    return '/images/products/shortbread.jpg';
  }
  if (n.includes('coffee') || n.includes('nescafe')) return '/images/products/iced-coffee.jpg';

  switch (category) {
    case 'Cakes':
      return '/images/products/chocolate-cake.jpg';
    case 'Pastries & Savories':
      return '/images/products/savories.jpg';
    case 'Cookies & Biscuits':
      return '/images/products/shortbread.jpg';
    case 'Beverages':
      return '/images/products/beverages.jpg';
    default:
      return '/images/products/buns.jpg';
  }
}

function makeSku(name, idx) {
  const letters = String(name || 'ITEM')
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, 'X');
  return `${letters}-${String(idx + 1).padStart(3, '0')}`;
}

function normalizeRowObject(rawObj, idx) {
  const lowerMap = {};
  for (const [k, v] of Object.entries(rawObj || {})) {
    lowerMap[String(k).trim().toLowerCase()] = v;
  }

  const pick = (...keys) => {
    for (const k of keys) {
      if (lowerMap[k] !== undefined && String(lowerMap[k]).trim() !== '') {
        return lowerMap[k];
      }
      const fuzzy = Object.keys(lowerMap).find((existing) => existing.includes(k));
      if (fuzzy && String(lowerMap[fuzzy]).trim() !== '') {
        return lowerMap[fuzzy];
      }
    }
    return '';
  };

  const name = String(pick('name', 'product name', 'product', 'item name', 'item', 'title')).trim();
  if (!name) return null;

  const tamilName = String(pick('tamilname', 'tamil name', 'tamil')).trim();
  const rawCategory = pick('category', 'group', 'type');
  const category = normalizeCategory(rawCategory || name);
  const rawPrice = String(pick('price', 'rate', 'mrp', 'amount', 'cost')).replace(/[^0-9.]/g, '');
  const rawStock = String(pick('stock', 'qty', 'quantity', 'available')).replace(/[^0-9.]/g, '');
  const rawMinStock = String(pick('minstock', 'min stock', 'reorder', 'alert')).replace(/[^0-9.]/g, '');
  const priceNum = rawPrice ? Number(rawPrice) : NaN;
  const stockNum = rawStock ? Number(rawStock) : NaN;
  const minStockNum = rawMinStock ? Number(rawMinStock) : NaN;
  const unit = String(pick('unit', 'uom') || 'pc').trim();
  const sku = String(pick('sku', 'code', 'item code') || makeSku(name, idx)).trim().toUpperCase();
  const image = String(pick('image', 'imageurl', 'photo', 'img') || '').trim() || guessImageForProduct(name, category);

  return {
    name,
    tamilName,
    sku,
    category,
    price: Number.isFinite(priceNum) && priceNum >= 0 ? priceNum : 0,
    unit: unit || 'pc',
    stock: Number.isFinite(stockNum) && stockNum >= 0 ? Math.round(stockNum) : 25,
    minStock: Number.isFinite(minStockNum) && minStockNum >= 0 ? Math.round(minStockNum) : 10,
    image,
    isAvailable: true,
  };
}

function parseExcelBuffer(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  return rows.map((row, idx) => normalizeRowObject(row, idx)).filter(Boolean);
}

async function parsePdfBuffer(buffer) {
  const lines = await extractPdfLines(buffer);

  const items = [];

  // Pattern 1: Key-Value blocks ("Name: ...", "Price: ...", etc.)
  const keyValLines = lines.filter((l) =>
    /^(name|product|item|tamil|sku|code|category|price|rate|unit|stock|qty)\s*[:=-]/i.test(l)
  );
  if (keyValLines.length >= 2) {
    let current = {};
    for (const line of lines) {
      const m = /^([a-zA-Z\s]+?)\s*[:=-]\s*(.+)$/.exec(line);
      if (!m) continue;
      const key = m[1].trim().toLowerCase();
      const val = m[2].trim();
      if ((key === 'name' || key === 'product' || key === 'item' || key === 'product name') && current.name) {
        const normalized = normalizeRowObject(current, items.length);
        if (normalized) items.push(normalized);
        current = {};
      }
      current[key] = val;
    }
    if (Object.keys(current).length > 0) {
      const normalized = normalizeRowObject(current, items.length);
      if (normalized) items.push(normalized);
    }
    if (items.length > 0) return items;
  }

  // Pattern 2: Delimited or spaced table rows (pipe |, comma, semicolon, tab, or "Name ... Price ... Stock")
  for (const line of lines) {
    if (/^(sku|code|item|product|name|no|#)\b/i.test(line) && /price|rate|category/i.test(line)) {
      continue; // Skip header line
    }

    if (/[|,;\t]/.test(line)) {
      const parts = line
        .split(/[|,;\t]/)
        .map((p) => p.trim())
        .filter((p) => p !== '');
      if (parts.length >= 2) {
        // Find price token
        const priceIdx = parts.findIndex((p, idx) => idx > 0 && /^(rs\.?|lkr)?\s*\d+(\.\d+)?$/i.test(p));
        if (priceIdx !== -1) {
          const price = Number(parts[priceIdx].replace(/[^0-9.]/g, ''));
          const name = parts[0];
          const skuMaybe = parts.find((p, i) => i > 0 && i < priceIdx && /^[A-Z0-9-]{3,12}$/i.test(p));
          const categoryMaybe = parts.find(
            (p, i) => i > 0 && i !== priceIdx && p !== skuMaybe && !/^\d+$/.test(p)
          );
          const stockMaybe = parts.find((p, i) => i > priceIdx && /^\d+$/.test(p));
          const unitMaybe = parts.find((p, i) => i > priceIdx && /^[a-zA-Z]{1,8}$/.test(p));
          const category = normalizeCategory(categoryMaybe || name);
          items.push({
            name,
            tamilName: '',
            sku: (skuMaybe || makeSku(name, items.length)).toUpperCase(),
            category,
            price: Number.isFinite(price) ? price : 0,
            unit: unitMaybe || 'pc',
            stock: stockMaybe ? Number(stockMaybe) : 25,
            minStock: 10,
            image: guessImageForProduct(name, category),
            isAvailable: true,
          });
          continue;
        }
      }
    }

    // Pattern 3: Free-text line ending with price (and optional unit/stock), e.g.:
    // "Butter Bun BRD-009 Bread & Buns 120 pc 40" or "Coconut Bun Rs. 100"
    const rowMatch = /^([A-Za-z0-9\s().,&-]{3,55}?)\s+(?:Rs\.?|LKR)?\s*(\d+(?:\.\d{1,2})?)(?:\s+([a-zA-Z]{1,8}))?(?:\s+(\d+))?$/i.exec(
      line
    );
    if (rowMatch) {
      let rawName = rowMatch[1].trim();
      const price = Number(rowMatch[2]);
      const unit = rowMatch[3] || 'pc';
      const stock = rowMatch[4] ? Number(rowMatch[4]) : 25;

      // Extract optional SKU / Category words from rawName
      let sku = '';
      const skuMatch = /\b([A-Z]{2,5}-\d{2,5})\b/.exec(rawName);
      if (skuMatch) {
        sku = skuMatch[1];
        rawName = rawName.replace(skuMatch[1], '').trim();
      }

      let detectedCategory = '';
      for (const cat of PRODUCT_CATEGORIES) {
        if (rawName.toLowerCase().includes(cat.toLowerCase())) {
          detectedCategory = cat;
          rawName = rawName.replace(new RegExp(cat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '').trim();
          break;
        }
      }
      const category = normalizeCategory(detectedCategory || rawName);
      if (rawName.length >= 2 && Number.isFinite(price) && price > 0) {
        items.push({
          name: rawName,
          tamilName: '',
          sku: (sku || makeSku(rawName, items.length)).toUpperCase(),
          category,
          price,
          unit,
          stock,
          minStock: 10,
          image: guessImageForProduct(rawName, category),
          isAvailable: true,
        });
      }
    }
  }

  return items;
}

module.exports = { parseExcelBuffer, parsePdfBuffer };
