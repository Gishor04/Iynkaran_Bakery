const mongoose = require('mongoose');

const PRODUCT_CATEGORIES = [
  'Bread & Buns',
  'Cakes',
  'Pastries & Savories',
  'Cookies & Biscuits',
  'Beverages',
];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    tamilName: {
      type: String,
      trim: true,
      default: '',
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: PRODUCT_CATEGORIES,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    unit: {
      type: String,
      trim: true,
      default: 'pc',
    },
    image: {
      type: String,
      trim: true,
      default: '/images/products/buns.png',
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    minStock: {
      type: Number,
      default: 10,
      min: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ category: 1, name: 1 });

const Product = mongoose.model('Product', productSchema);

module.exports = { Product, PRODUCT_CATEGORIES };
