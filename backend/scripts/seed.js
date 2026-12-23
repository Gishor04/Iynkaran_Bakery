require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { Product } = require('../models/Product');
const Bill = require('../models/Bill');
const User = require('../models/User');

const SAMPLE_PRODUCTS = [
  // Bread & Buns
  { name: 'Sandwich Bread (450g)', tamilName: 'சாண்ட்விச் பாண்', sku: 'BRD-001', category: 'Bread & Buns', price: 180, unit: 'loaf', image: '/images/products/bread.jpg', stock: 45, minStock: 10 },
  { name: 'Roast Paan', tamilName: 'ரோஸ்ட் பாண்', sku: 'BRD-002', category: 'Bread & Buns', price: 140, unit: 'loaf', image: '/images/products/roast-paan.jpg', stock: 60, minStock: 15 },
  { name: 'Seeni Sambol Bun', tamilName: 'சீனி சம்பல் பணிஸ்', sku: 'BRD-003', category: 'Bread & Buns', price: 90, unit: 'pc', image: '/images/products/buns.jpg', stock: 55, minStock: 12 },
  { name: 'Cream Bun', tamilName: 'கிரீம் பணிஸ்', sku: 'BRD-004', category: 'Bread & Buns', price: 110, unit: 'pc', image: '/images/products/cream-bun.jpg', stock: 40, minStock: 10 },
  { name: 'Jam Bun', tamilName: 'ஜாம் பணிஸ்', sku: 'BRD-005', category: 'Bread & Buns', price: 85, unit: 'pc', image: '/images/products/jam-bun.jpg', stock: 48, minStock: 10 },

  // Pastries & Savories
  { name: 'Fish Bun', tamilName: 'மீன் பணிஸ்', sku: 'SAV-001', category: 'Pastries & Savories', price: 120, unit: 'pc', image: '/images/products/fish-bun.jpg', stock: 65, minStock: 15 },
  { name: 'Chicken Roll', tamilName: 'சிக்கன் ரோல்', sku: 'SAV-002', category: 'Pastries & Savories', price: 160, unit: 'pc', image: '/images/products/chicken-roll.jpg', stock: 50, minStock: 12 },
  { name: 'Vegetable Samosa', tamilName: 'மரக்கறி சமோசா', sku: 'SAV-003', category: 'Pastries & Savories', price: 80, unit: 'pc', image: '/images/products/samosa.jpg', stock: 70, minStock: 15 },
  { name: 'Egg Puff Pastry', tamilName: 'முட்டை பேஸ்ட்ரி', sku: 'SAV-004', category: 'Pastries & Savories', price: 130, unit: 'pc', image: '/images/products/egg-puff.jpg', stock: 42, minStock: 10 },
  { name: 'Butter Croissant', tamilName: 'பட்டர் குரோசண்ட்', sku: 'SAV-005', category: 'Pastries & Savories', price: 220, unit: 'pc', image: '/images/products/pastries.jpg', stock: 25, minStock: 8 },

  // Cakes
  { name: 'Rich Chocolate Cake (1kg)', tamilName: 'சொக்லேட் கேக் (1kg)', sku: 'CAK-001', category: 'Cakes', price: 3200, unit: 'kg', image: '/images/products/chocolate-cake.jpg', stock: 8, minStock: 3 },
  { name: 'Red Velvet Cake (1kg)', tamilName: 'ரெட் வெல்வெட் கேக்', sku: 'CAK-002', category: 'Cakes', price: 3800, unit: 'kg', image: '/images/products/celebration-cake.jpg', stock: 6, minStock: 2 },
  { name: 'Birthday Ribbon Cake (1kg)', tamilName: 'பிறந்தநாள் கேக்', sku: 'CAK-003', category: 'Cakes', price: 2900, unit: 'kg', image: '/images/products/birthday-cake.jpg', stock: 9, minStock: 3 },
  { name: 'Butter Cake Slice', tamilName: 'பட்டர் கேக் துண்டு', sku: 'CAK-004', category: 'Cakes', price: 170, unit: 'pc', image: '/images/products/butter-cake-slice.jpg', stock: 36, minStock: 10 },
  { name: 'Chocolate Muffin', tamilName: 'சொக்லேட் மஃபின்', sku: 'CAK-005', category: 'Cakes', price: 190, unit: 'pc', image: '/images/products/chocolate-muffin.jpg', stock: 30, minStock: 8 },

  // Cookies & Biscuits
  { name: 'Choco Chip Cookies (Pack)', tamilName: 'சொக்கோ சிப் பிஸ்கட்', sku: 'COK-001', category: 'Cookies & Biscuits', price: 350, unit: 'pack', image: '/images/products/cookies.svg', stock: 32, minStock: 8 },
  { name: 'Butter Shortbread (Pack)', tamilName: 'பட்டர் பிஸ்கட்', sku: 'COK-002', category: 'Cookies & Biscuits', price: 300, unit: 'pack', image: '/images/products/shortbread.jpg', stock: 28, minStock: 8 },
  { name: 'Crispy Milk Rusk (Pack)', tamilName: 'மில்க் ரஸ்க்', sku: 'COK-003', category: 'Cookies & Biscuits', price: 240, unit: 'pack', image: '/images/products/milk-rusk.svg', stock: 35, minStock: 10 },

  // Beverages
  { name: 'Ceylon Milk Tea', tamilName: 'பால் தேநீர்', sku: 'BEV-001', category: 'Beverages', price: 120, unit: 'cup', image: '/images/products/milk-tea.jpg', stock: 100, minStock: 20 },
  { name: 'Iced Coffee', tamilName: 'ஐஸ் கோப்பி', sku: 'BEV-002', category: 'Beverages', price: 220, unit: 'bottle', image: '/images/products/iced-coffee.jpg', stock: 24, minStock: 6 },
];

const CUSTOMERS = [
  { name: 'Walk-in Customer', phone: '' },
  { name: 'Suresh Kumar', phone: '0771234567' },
  { name: 'Kavitha Rajan', phone: '0778901234' },
  { name: 'Nadarajah', phone: '0714567890' },
  { name: 'Priya Selvam', phone: '0762345678' },
  { name: 'Tharshan', phone: '0773456789' },
  { name: 'Meena Devi', phone: '0759876543' },
];

function deterministicRand(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function makeBill(products, dateObj, seqNum, seed) {
  const itemCount = 2 + Math.floor(deterministicRand(seed + 1) * 4);
  const chosenIndices = new Set();
  const items = [];

  for (let i = 0; i < itemCount; i += 1) {
    const idx = Math.floor(deterministicRand(seed + i * 7 + 3) * products.length);
    if (chosenIndices.has(idx)) continue;
    chosenIndices.add(idx);

    const p = products[idx];
    const isWholeCake = p.category === 'Cakes' && p.unit === 'kg';
    const qty = isWholeCake ? 1 : 1 + Math.floor(deterministicRand(seed + i * 11 + 5) * 4);
    const lineTotal = qty * p.price;

    items.push({
      productId: p._id,
      name: p.name,
      tamilName: p.tamilName,
      category: p.category,
      unit: p.unit,
      quantity: qty,
      unitPrice: p.price,
      lineTotal,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const discountAmount = 0;
  const netTotal = subtotal;

  const paymentMethod = 'Cash';
  const cashReceived =
    Math.ceil(netTotal / 100) * 100 + (deterministicRand(seed + 29) > 0.7 ? 500 : 0);
  const balance = cashReceived - netTotal;

  const customer = CUSTOMERS[Math.floor(deterministicRand(seed + 31) * CUSTOMERS.length)];

  const local = new Date(dateObj.getTime() + 5.5 * 60 * 60 * 1000);
  const y = local.getUTCFullYear();
  const m = String(local.getUTCMonth() + 1).padStart(2, '0');
  const d = String(local.getUTCDate()).padStart(2, '0');

  return {
    invoiceNumber: `IB-${y}${m}${d}-${String(seqNum).padStart(4, '0')}`,
    items,
    subtotal,
    discountType: 'flat',
    discountValue: discountAmount,
    discountAmount,
    netTotal,
    paymentMethod,
    cashReceived,
    balance,
    customerName: customer.name,
    customerPhone: customer.phone,
    cashierName: seqNum % 2 === 0 ? 'Counter Staff' : 'Inkaran Admin',
    billedAt: dateObj,
  };
}

function buildLocalDate(year, month, day, hour, minute) {
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  const h = String(hour).padStart(2, '0');
  const min = String(minute).padStart(2, '0');
  return new Date(`${year}-${m}-${d}T${h}:${min}:00.000+05:30`);
}

async function seedDatabase() {
  await connectDB();

  console.log('Clearing existing users, products, and bills...');
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Bill.deleteMany({})]);

  console.log('Creating Admin and User accounts...');
  await User.insertMany([
    {
      username: 'admin',
      fullName: 'Inkaran Admin',
      role: 'admin',
      passwordHash: User.hashPassword('admin123'),
    },
    {
      username: 'user',
      fullName: 'Counter Staff',
      role: 'user',
      passwordHash: User.hashPassword('user123'),
    },
  ]);

  console.log('Inserting Inkaran Bakery products with images...');
  await Product.insertMany(SAMPLE_PRODUCTS);

  console.log('No dummy bills seeded — sales will record only real POS purchases.');
  console.log('Seed completed successfully! (Admin: admin/admin123 | User: user/user123)');
  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
