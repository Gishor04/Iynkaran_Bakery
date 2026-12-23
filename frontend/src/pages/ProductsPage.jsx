import { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Lock,
  ShieldCheck,
  FileSpreadsheet,
  CheckCircle2,
  Download,
} from 'lucide-react';
import { api } from '../services/api';
import { formatCurrency } from '../utils/formatters';
import { useLanguage } from '../utils/i18n';

const CATEGORIES = [
  'Bread & Buns',
  'Pastries & Savories',
  'Cakes',
  'Cookies & Biscuits',
  'Beverages',
];

const PRESET_IMAGES = [
  { label: 'Sandwich Bread', path: '/images/products/bread.jpg' },
  { label: 'Roast Paan', path: '/images/products/roast-paan.jpg' },
  { label: 'Seeni Sambol Bun', path: '/images/products/buns.jpg' },
  { label: 'Cream Bun', path: '/images/products/cream-bun.jpg' },
  { label: 'Jam Bun', path: '/images/products/jam-bun.jpg' },
  { label: 'Fish Bun', path: '/images/products/fish-bun.jpg' },
  { label: 'Chicken Roll', path: '/images/products/chicken-roll.jpg' },
  { label: 'Vegetable Samosa', path: '/images/products/samosa.jpg' },
  { label: 'Egg Puff Pastry', path: '/images/products/egg-puff.jpg' },
  { label: 'Butter Croissant', path: '/images/products/pastries.jpg' },
  { label: 'Rich Chocolate Cake', path: '/images/products/chocolate-cake.jpg' },
  { label: 'Red Velvet Cake', path: '/images/products/celebration-cake.jpg' },
  { label: 'Birthday Ribbon Cake', path: '/images/products/birthday-cake.jpg' },
  { label: 'Butter Cake Slice', path: '/images/products/butter-cake-slice.jpg' },
  { label: 'Chocolate Muffin', path: '/images/products/chocolate-muffin.jpg' },
  { label: 'Choco Chip Cookies', path: '/images/products/shortbread.jpg' },
  { label: 'Butter Shortbread', path: '/images/products/shortbread.jpg' },
  { label: 'Crispy Milk Rusk', path: '/images/products/roast-paan.jpg' },
  { label: 'Ceylon Milk Tea', path: '/images/products/milk-tea.jpg' },
  { label: 'Iced Coffee', path: '/images/products/iced-coffee.jpg' },
  { label: 'Ritzbury Milk', path: '/images/products/ritzbury-milk.jpg' },
  { label: 'Ritzbury Cashew', path: '/images/products/ritzbury-cashew.jpg' },
  { label: 'Ritzbury Peanut', path: '/images/products/ritzbury-peanut.jpg' },
  { label: 'Ritzbury Chokobix', path: '/images/products/ritzbury-chokobix.jpg' },
  { label: 'Ritzbury Bubbles', path: '/images/products/ritzbury-bubbles.jpg' },
  { label: 'Ritzbury Fingers', path: '/images/products/ritzbury-fingers.jpg' },
  { label: 'Ritzbury Chunky Choc', path: '/images/products/ritzbury-chunky.jpg' },
  { label: 'Ritzbury Pebbles', path: '/images/products/ritzbury-pebbles.jpg' },
  { label: 'Pepsi', path: '/images/products/pepsi-real.jpg' },
  { label: '7up', path: '/images/products/7up-real.jpg' },
  { label: 'Mirinda', path: '/images/products/mirinda-real.jpg' },
  { label: 'Sting', path: '/images/products/sting-real.jpg' },
  { label: 'Cream Soda', path: '/images/products/cream-soda-real.jpg' },
  { label: 'Ginger Beer', path: '/images/products/ginger-beer-real.jpg' },
  { label: 'Nestomalt Pack', path: '/images/products/nestomalt-pack.jpg' },
  { label: 'Nestomalt Tin', path: '/images/products/nestomalt-tin.jpg' },
  { label: 'Nestomalt Sachet', path: '/images/products/nestomalt-sachet.jpg' },
  { label: 'Milo UHT', path: '/images/products/milo-uht.jpg' },
  { label: 'Milo Pack', path: '/images/products/milo-pack.jpg' },
  { label: 'Nescafe 3in1', path: '/images/products/nescafe-3in1.jpg' },
  { label: 'Maggi Curry', path: '/images/products/maggi-curry.jpg' },
  { label: 'Maggi Chicken', path: '/images/products/maggi-chicken.jpg' },
  { label: 'Smak Mango Nectar', path: '/images/products/smak-mango-real.jpg' },
  { label: 'Smak Woodapple Nectar', path: '/images/products/smak-woodapple-real.jpg' },
  { label: 'Astra Margarine', path: '/images/products/astra-real.jpg' },
  { label: 'Chello Yoghurt', path: '/images/products/chello-yogurt.jpg' },
  { label: 'Soan Papdi', path: '/images/products/soan-papdi-real.jpg' },
  { label: 'Spicy Mixture', path: '/images/products/mixture-real.jpg' },
  { label: 'Murukku', path: '/images/products/murukku-real.jpg' },
  { label: 'Pakkoda', path: '/images/products/pakkoda-real.jpg' },
  { label: 'Vanilla Ice Cream Tub', path: '/images/products/ice-cream-vanilla-eh.jpg' },
  { label: 'Vanilla Ice Cream Cup', path: '/images/products/ice-cream-cup-vanilla.jpg' },
  { label: 'Chocolate Ice Cream Cup', path: '/images/products/ice-cream-cup-chocolate.jpg' },
  { label: 'Fruit & Nut Ice Cream Cup', path: '/images/products/ice-cream-cup-fruitnut.jpg' },
  { label: 'Chocolate Cone', path: '/images/products/ice-cream-cone-chocolate.jpg' },
  { label: 'Vanilla Cone', path: '/images/products/ice-cream-cone-vanilla.jpg' },
  { label: 'Pineapple Jam', path: '/images/products/pineapple-jam.jpg' },
  { label: 'Strawberry Jam', path: '/images/products/strawberry-jam.jpg' },
  { label: 'Woodapple Jam', path: '/images/products/woodapple-jam.jpg' },
  { label: 'Jam Cup (100g)', path: '/images/products/jam-cup.jpg' },
];

const EMPTY_FORM = {
  name: '',
  tamilName: '',
  sku: '',
  category: 'Bread & Buns',
  price: '',
  unit: 'pc',
  image: '/images/products/buns.jpg',
  stock: '25',
  minStock: '10',
  isAvailable: true,
};

export default function ProductsPage({ products, currentUser, onProductsChanged }) {
  const { t } = useLanguage();
  const isAdmin = currentUser?.role === 'admin';
  const fileInputRef = useRef(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Excel / PDF Import State
  const [importing, setImporting] = useState(false);
  const [importFileName, setImportFileName] = useState('');
  const [importedRows, setImportedRows] = useState([]);
  const [importError, setImportError] = useState('');
  const [importNotice, setImportNotice] = useState('');

  const openCreate = () => {
    if (!isAdmin) return;
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setShowForm(true);
  };

  const openEdit = (prod) => {
    if (!isAdmin) return;
    setEditingId(prod._id);
    setForm({
      name: prod.name,
      tamilName: prod.tamilName || '',
      sku: prod.sku,
      category: prod.category,
      price: String(prod.price),
      unit: prod.unit || 'pc',
      image: prod.image || '/images/products/buns.jpg',
      stock: String(prod.stock),
      minStock: String(prod.minStock ?? 10),
      isAvailable: prod.isAvailable !== false,
    });
    setError('');
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock) || 0,
        minStock: Number(form.minStock) || 0,
      };
      if (editingId) {
        await api.updateProduct(editingId, payload);
      } else {
        await api.createProduct(payload);
      }
      setShowForm(false);
      await onProductsChanged();
    } catch (err) {
      setError(err.message || 'Could not save bakery item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!isAdmin) return;
    if (!window.confirm(`Delete "${name}" from menu?`)) return;
    await api.deleteProduct(id);
    await onProductsChanged();
  };

  const handleDownloadTemplate = () => {
    const templateRows = [
      {
        Name: 'Butter Bun',
        'Tamil Name': 'பட்டர் பன்',
        SKU: 'BRD-101',
        Category: 'Bread & Buns',
        Price: 90,
        Unit: 'pc',
        Stock: 40,
        'Min Stock': 10,
        Image: '/images/products/buns.jpg',
      },
      {
        Name: 'Chicken Roll',
        'Tamil Name': 'சிக்கன் ரோல்',
        SKU: 'PAS-102',
        Category: 'Pastries & Savories',
        Price: 150,
        Unit: 'pc',
        Stock: 30,
        'Min Stock': 10,
        Image: '/images/products/chicken-roll.jpg',
      },
      {
        Name: 'Butter Cake Slice',
        'Tamil Name': 'பட்டர் கேக்',
        SKU: 'CAK-103',
        Category: 'Cakes',
        Price: 180,
        Unit: 'slice',
        Stock: 25,
        'Min Stock': 8,
        Image: '/images/products/butter-cake-slice.jpg',
      },
    ];

    const workbook = XLSX.utils.book_new();
    const itemsSheet = XLSX.utils.json_to_sheet(templateRows);
    itemsSheet['!cols'] = [
      { wch: 22 },
      { wch: 18 },
      { wch: 12 },
      { wch: 22 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 12 },
      { wch: 34 },
    ];
    XLSX.utils.book_append_sheet(workbook, itemsSheet, 'Bakery Items');

    const guideRows = [
      { Field: 'Name', Required: 'Yes', Notes: 'English product name (e.g. Butter Bun)' },
      { Field: 'Tamil Name', Required: 'Optional', Notes: 'Tamil name for POS & display' },
      { Field: 'SKU', Required: 'Optional', Notes: 'Unique item code (auto-generated if blank)' },
      {
        Field: 'Category',
        Required: 'Optional',
        Notes: 'Bread & Buns | Pastries & Savories | Cakes | Cookies & Biscuits | Beverages',
      },
      { Field: 'Price', Required: 'Yes', Notes: 'Selling price in LKR (numbers only)' },
      { Field: 'Unit', Required: 'Optional', Notes: 'pc, loaf, pkt, slice, cup (default: pc)' },
      { Field: 'Stock', Required: 'Optional', Notes: 'Available stock quantity (default: 25)' },
      { Field: 'Min Stock', Required: 'Optional', Notes: 'Low stock alert level (default: 10)' },
      { Field: 'Image', Required: 'Optional', Notes: 'Leave blank to auto-match bakery photo' },
    ];
    const guideSheet = XLSX.utils.json_to_sheet(guideRows);
    guideSheet['!cols'] = [{ wch: 14 }, { wch: 12 }, { wch: 68 }];
    XLSX.utils.book_append_sheet(workbook, guideSheet, 'Instructions');

    XLSX.writeFile(workbook, 'Inkaran-Bakery-Items-Template.xlsx');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportNotice('');
    setImporting(true);
    try {
      const result = await api.parseProductImportFile(file);
      const rows = result.products || [];
      setImportFileName(result.fileName || file.name);
      setImportedRows(rows);
      // If file has a single product, also populate the New Item Form fields automatically
      if (rows.length === 1) {
        const one = rows[0];
        setEditingId(null);
        setForm({
          name: one.name || '',
          tamilName: one.tamilName || '',
          sku: one.sku || '',
          category: one.category || 'Bread & Buns',
          price: String(one.price ?? ''),
          unit: one.unit || 'pc',
          image: one.image || '/images/products/buns.jpg',
          stock: String(one.stock ?? 25),
          minStock: String(one.minStock ?? 10),
          isAvailable: true,
        });
        setShowForm(true);
      }
      setImportNotice(
        `Loaded ${rows.length} product(s) from "${file.name}". Review or edit any field below and save.`
      );
    } catch (err) {
      setImportError(err.message || 'Could not parse file.');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const updateImportedRow = (idx, field, value) => {
    setImportedRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const removeImportedRow = (idx) => {
    setImportedRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveImportedAll = async () => {
    if (importedRows.length === 0) return;
    setSaving(true);
    setImportError('');
    try {
      const res = await api.bulkImportProducts(importedRows);
      setImportedRows([]);
      setImportFileName('');
      setShowForm(false);
      setImportNotice(
        `Saved imported products: ${res.createdCount} added, ${res.updatedCount} updated.`
      );
      await onProductsChanged();
    } catch (err) {
      setImportError(err.message || 'Failed to save imported products.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div
        className="card"
        style={{
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--burgundy)' }}>
            Bakery Items, Photos & Prices ({products.length})
          </h2>
          <div style={{ fontSize: '0.82rem', color: 'var(--espresso-muted)' }}>
            {isAdmin
              ? 'Admin mode active — add/edit prices manually or upload Excel / PDF to auto-fill all fields'
              : 'View-only mode — only Admin can add items or change product prices'}
          </div>
        </div>

        {isAdmin ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.pdf"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />
            <button
              type="button"
              className="btn-secondary"
              onClick={handleDownloadTemplate}
              title="Download sample Excel template before uploading"
            >
              <Download size={16} />
              {t('downloadTemplate')}
            </button>
            <button
              type="button"
              className="btn-burgundy"
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
            >
              <FileSpreadsheet size={16} />
              {importing ? t('readingFile') : t('uploadExcelPdf')}
            </button>
            <button type="button" className="btn-primary" onClick={openCreate}>
              <Plus size={16} /> {t('addBakeryItem')}
            </button>
          </div>
        ) : (
          <span className="badge badge-burgundy" style={{ padding: '7px 14px', fontSize: '0.82rem' }}>
            <Lock size={14} /> {t('priceLockedAdmin')}
          </span>
        )}
      </div>

      {!isAdmin && (
        <div
          className="section-linen"
          style={{
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.86rem',
            color: 'var(--espresso)',
          }}
        >
          <ShieldCheck size={18} color="var(--burgundy)" />
          <span>
            You are signed in as <strong>User (Cashier)</strong>. Only <strong>Admin</strong> can
            change bakery item prices, add new items, or upload Excel/PDF sheets.
          </span>
        </div>
      )}

      {importError && (
        <div
          style={{
            padding: '11px 14px',
            borderRadius: '10px',
            backgroundColor: 'var(--danger-bg)',
            color: 'var(--danger)',
            fontWeight: 600,
            fontSize: '0.86rem',
          }}
        >
          {importError}
        </div>
      )}

      {importNotice && (
        <div
          style={{
            padding: '11px 14px',
            borderRadius: '10px',
            backgroundColor: 'var(--success-bg)',
            color: 'var(--success)',
            fontWeight: 600,
            fontSize: '0.86rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={16} />
          <span>{importNotice}</span>
        </div>
      )}

      {/* Pre-filled Editable Preview for Uploaded Excel / PDF */}
      {isAdmin && importedRows.length > 0 && (
        <div className="card" style={{ padding: '18px', border: '2px solid var(--caramel)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '12px',
            }}
          >
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', color: 'var(--burgundy)' }}>
                Auto-Filled Products from "{importFileName}" ({importedRows.length})
              </h3>
              <div style={{ fontSize: '0.78rem', color: 'var(--espresso-muted)' }}>
                Verify or edit any field before saving to MongoDB Atlas
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setImportedRows([]);
                  setImportFileName('');
                }}
              >
                <X size={15} /> Discard
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={saving}
                onClick={handleSaveImportedAll}
              >
                <CheckCircle2 size={15} />
                {saving ? 'Saving...' : `Save All (${importedRows.length})`}
              </button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>English Name</th>
                  <th>Tamil Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price (LKR)</th>
                  <th>Unit</th>
                  <th>Stock</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {importedRows.map((row, idx) => (
                  <tr key={`${row.sku}-${idx}`}>
                    <td>
                      <img
                        src={row.image || '/images/products/buns.jpg'}
                        alt={row.name}
                        style={{
                          width: '40px',
                          height: '40px',
                          objectFit: 'cover',
                          borderRadius: '6px',
                          border: '1px solid var(--border)',
                        }}
                      />
                    </td>
                    <td>
                      <input
                        className="input-field"
                        style={{ minWidth: '150px', padding: '6px 8px' }}
                        value={row.name}
                        onChange={(e) => updateImportedRow(idx, 'name', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        className="input-field"
                        style={{ minWidth: '130px', padding: '6px 8px' }}
                        value={row.tamilName || ''}
                        onChange={(e) => updateImportedRow(idx, 'tamilName', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        className="input-field"
                        style={{ width: '95px', padding: '6px 8px' }}
                        value={row.sku}
                        onChange={(e) => updateImportedRow(idx, 'sku', e.target.value.toUpperCase())}
                      />
                    </td>
                    <td>
                      <select
                        className="input-field"
                        style={{ minWidth: '150px', padding: '6px 8px' }}
                        value={row.category}
                        onChange={(e) => updateImportedRow(idx, 'category', e.target.value)}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        className="input-field"
                        style={{ width: '95px', padding: '6px 8px' }}
                        value={row.price}
                        onChange={(e) => updateImportedRow(idx, 'price', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        className="input-field"
                        style={{ width: '70px', padding: '6px 8px' }}
                        value={row.unit}
                        onChange={(e) => updateImportedRow(idx, 'unit', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        className="input-field"
                        style={{ width: '75px', padding: '6px 8px' }}
                        value={row.stock}
                        onChange={(e) => updateImportedRow(idx, 'stock', e.target.value)}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ padding: '5px 7px', color: 'var(--danger)' }}
                        onClick={() => removeImportedRow(idx)}
                        title="Remove row"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isAdmin && showForm && (
        <form onSubmit={handleSave} className="card" style={{ padding: '18px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
            }}
          >
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--burgundy)' }}>
              {editingId ? 'Edit Bakery Item & Price' : 'New Bakery Item'}
            </h3>
            <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>
              <X size={16} /> Cancel
            </button>
          </div>

          {error && (
            <div
              style={{
                padding: '9px 12px',
                backgroundColor: 'var(--danger-bg)',
                color: 'var(--danger)',
                borderRadius: '8px',
                marginBottom: '12px',
                fontSize: '0.85rem',
              }}
            >
              {error}
            </div>
          )}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: '12px',
            }}
          >
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>English Name *</label>
              <input
                required
                className="input-field"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Tamil Name</label>
              <input
                className="input-field"
                value={form.tamilName}
                onChange={(e) => setForm({ ...form, tamilName: e.target.value })}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>SKU Code *</label>
              <input
                required
                className="input-field"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Category *</label>
              <select
                className="input-field"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Price (LKR) *</label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                className="input-field"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Unit</label>
              <input
                className="input-field"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Stock Qty</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Product Photo Preset</label>
              <select
                className="input-field"
                value={PRESET_IMAGES.some((p) => p.path === form.image) ? form.image : ''}
                onChange={(e) => e.target.value && setForm({ ...form, image: e.target.value })}
              >
                <option value="">Custom Image URL</option>
                {PRESET_IMAGES.map((p) => (
                  <option key={p.path} value={p.path}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Image URL / Path</label>
              <input
                className="input-field"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/images/products/buns.jpg"
              />
            </div>
          </div>

          <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Item & Price' : 'Save Item'}
            </button>
          </div>
        </form>
      )}

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>SKU</th>
                <th>Item Name</th>
                <th>Category</th>
                <th style={{ textAlign: 'right' }}>Price</th>
                <th style={{ textAlign: 'right' }}>Stock</th>
                <th>Status</th>
                {isAdmin && <th style={{ textAlign: 'right' }}>Admin Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => {
                const low = prod.stock <= (prod.minStock ?? 10);
                return (
                  <tr key={prod._id}>
                    <td>
                      <img
                        src={prod.image || '/images/products/buns.jpg'}
                        alt={prod.name}
                        style={{
                          width: '56px',
                          height: '44px',
                          objectFit: 'contain',
                          backgroundColor: '#FAF7F2',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          display: 'block',
                        }}
                      />
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>{prod.sku}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{prod.name}</div>
                      {prod.tamilName && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--espresso-muted)' }}>
                          {prod.tamilName}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-linen">{prod.category}</span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--burgundy)' }}>
                      {formatCurrency(prod.price)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {prod.stock} {prod.unit}
                    </td>
                    <td>
                      {prod.stock <= 0 ? (
                        <span className="badge badge-danger">Out of Stock</span>
                      ) : low ? (
                        <span className="badge badge-warning">Low Stock</span>
                      ) : (
                        <span className="badge badge-success">In Stock</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                            onClick={() => openEdit(prod)}
                            title="Edit price & details"
                          >
                            <Pencil size={13} /> Edit Price
                          </button>
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{ padding: '5px 8px', color: 'var(--danger)' }}
                            onClick={() => handleDelete(prod._id, prod.name)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
