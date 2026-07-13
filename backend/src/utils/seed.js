// Run with: npm run seed
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([User.deleteMany(), Category.deleteMany(), Product.deleteMany()]);

  console.log('Creating admin user...');
  await User.create({
    name: 'Admin User',
    email: 'admin@fashionstore.com',
    password: 'Admin@12345',
    role: 'admin',
    isEmailVerified: true,
  });

  console.log('Creating categories...');
  const categories = await Category.create([
    { name: "Men's Hoodies", gender: 'men' },
    { name: "Men's Jeans", gender: 'men' },
    { name: "Women's Dresses", gender: 'women' },
    { name: "Women's Jeans", gender: 'women' },
    { name: 'Sneakers', gender: 'unisex' },
    { name: 'Accessories', gender: 'unisex' },
  ]);

  const [hoodies, mensJeans, dresses, womensJeans, sneakers, accessories] = categories;

  console.log('Creating sample products...');
  await Product.create([
    {
      name: 'Nike Classic Pullover Hoodie',
      description: 'A cozy, everyday pullover hoodie in soft French terry cotton.',
      brand: 'Nike',
      category: hoodies._id,
      gender: 'men',
      images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800'],
      price: 65,
      discountPercent: 10,
      material: 'Cotton blend',
      variants: [
        { size: 'S', color: 'Black', colorHex: '#000000', stock: 20, sku: 'NKH-S-BLK' },
        { size: 'M', color: 'Black', colorHex: '#000000', stock: 25, sku: 'NKH-M-BLK' },
        { size: 'L', color: 'Grey', colorHex: '#808080', stock: 15, sku: 'NKH-L-GRY' },
      ],
      tags: ['new-arrival', 'trending'],
      isNewArrival: true,
      isFeatured: true,
    },
    {
      name: 'Nike Tech Fleece Jacket',
      description: 'Lightweight yet warm zip-up jacket built for movement.',
      brand: 'Nike',
      category: hoodies._id,
      gender: 'men',
      images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800'],
      price: 110,
      material: 'Polyester fleece',
      variants: [
        { size: 'M', color: 'Navy', colorHex: '#000080', stock: 18, sku: 'NKJ-M-NVY' },
        { size: 'L', color: 'Navy', colorHex: '#000080', stock: 12, sku: 'NKJ-L-NVY' },
      ],
      tags: ['best-seller'],
      isBestSeller: true,
    },
    {
      name: "Levi's 501 Original Fit Jeans",
      description: 'The original blue jean since 1873. Straight leg, button fly.',
      brand: "Levi's",
      category: mensJeans._id,
      gender: 'men',
      images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=800'],
      price: 79.5,
      material: 'Denim',
      variants: [
        { size: '30', color: 'Indigo', colorHex: '#3F5C8A', stock: 20, sku: 'LV501-30-IND' },
        { size: '32', color: 'Indigo', colorHex: '#3F5C8A', stock: 22, sku: 'LV501-32-IND' },
        { size: '34', color: 'Black', colorHex: '#000000', stock: 14, sku: 'LV501-34-BLK' },
      ],
      tags: ['best-seller'],
      isBestSeller: true,
    },
    {
      name: 'Zara Satin Wrap Midi Dress',
      description: 'An elegant satin midi dress with a flattering wrap silhouette.',
      brand: 'Zara',
      category: dresses._id,
      gender: 'women',
      images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'],
      price: 89,
      discountPercent: 15,
      material: 'Satin',
      variants: [
        { size: 'S', color: 'Emerald', colorHex: '#046307', stock: 10, sku: 'ZR-S-EMR' },
        { size: 'M', color: 'Emerald', colorHex: '#046307', stock: 14, sku: 'ZR-M-EMR' },
        { size: 'L', color: 'Black', colorHex: '#000000', stock: 9, sku: 'ZR-L-BLK' },
      ],
      tags: ['new-arrival'],
      isNewArrival: true,
      isFeatured: true,
    },
    {
      name: "Levi's High-Rise Mom Jeans",
      description: 'Vintage-inspired high-rise fit with a relaxed leg.',
      brand: "Levi's",
      category: womensJeans._id,
      gender: 'women',
      images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800'],
      price: 84,
      material: 'Denim',
      variants: [
        { size: '26', color: 'Light Wash', colorHex: '#A9C4D8', stock: 16, sku: 'LVMOM-26-LW' },
        { size: '28', color: 'Light Wash', colorHex: '#A9C4D8', stock: 18, sku: 'LVMOM-28-LW' },
      ],
      tags: ['trending'],
    },
    {
      name: 'Nike Air Max Sneakers',
      description: 'Iconic cushioning meets street-ready style.',
      brand: 'Nike',
      category: sneakers._id,
      gender: 'unisex',
      images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'],
      price: 150,
      material: 'Mesh/Synthetic',
      variants: [
        { size: '9', color: 'White', colorHex: '#FFFFFF', stock: 20, sku: 'NKAM-9-WHT' },
        { size: '10', color: 'White', colorHex: '#FFFFFF', stock: 25, sku: 'NKAM-10-WHT' },
        { size: '11', color: 'Black', colorHex: '#000000', stock: 15, sku: 'NKAM-11-BLK' },
      ],
      tags: ['best-seller', 'trending'],
      isBestSeller: true,
      isFeatured: true,
    },
    {
      name: 'Leather Minimalist Belt',
      description: 'Full-grain leather belt with a brushed metal buckle.',
      brand: 'Zara',
      category: accessories._id,
      gender: 'unisex',
      images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800'],
      price: 35,
      material: 'Genuine leather',
      variants: [
        { size: 'M', color: 'Brown', colorHex: '#5C4033', stock: 30, sku: 'BLT-M-BRN' },
        { size: 'L', color: 'Black', colorHex: '#000000', stock: 28, sku: 'BLT-L-BLK' },
      ],
      tags: ['new-arrival'],
      isNewArrival: true,
    },
  ]);

  console.log('Seed complete! Admin login: admin@fashionstore.com / Admin@12345');
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
