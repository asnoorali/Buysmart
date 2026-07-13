'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { Category, Product } from '@/types';
import { useAppDispatch } from '@/redux/hooks';
import { pushToast } from '@/redux/slices/uiSlice';

const emptyForm = {
  name: '',
  description: '',
  brand: '',
  category: '',
  gender: 'unisex',
  price: '',
  discountPercent: '0',
  material: '',
  images: '',
  variantSize: '',
  variantColor: '',
  variantStock: '',
};

export default function AdminProductsPage() {
  const dispatch = useAppDispatch();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = () => {
    api.get('/admin/products').then(({ data }) => setProducts(data.data.products));
    api.get('/categories').then(({ data }) => setCategories(data.data.categories));
  };

  useEffect(load, []);

  const createProduct = async () => {
    try {
      await api.post('/admin/products', {
        name: form.name,
        description: form.description,
        brand: form.brand,
        category: form.category,
        gender: form.gender,
        price: Number(form.price),
        discountPercent: Number(form.discountPercent),
        material: form.material,
        images: form.images.split(',').map((s) => s.trim()).filter(Boolean),
        variants: JSON.stringify([
          {
            size: form.variantSize,
            color: form.variantColor,
            stock: Number(form.variantStock),
            sku: `${form.brand}-${form.variantSize}-${form.variantColor}`.toUpperCase().replace(/\s+/g, ''),
          },
        ]),
      });
      dispatch(pushToast({ message: 'Product created.', type: 'success' }));
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await api.delete(`/admin/products/${id}`);
      dispatch(pushToast({ message: 'Product deactivated.', type: 'success' }));
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="eyebrow">{products.length} Products</p>
        <button onClick={() => setShowForm((v) => !v)} className="btn-secondary !px-4 !py-2 text-xs">
          <Plus size={14} /> New Product
        </button>
      </div>

      {showForm && (
        <div className="border border-line dark:border-white/10 p-6 mb-8 grid sm:grid-cols-2 gap-3">
          <input placeholder="Name" className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input placeholder="Brand" className="input-field" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          <textarea placeholder="Description" className="input-field sm:col-span-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <select className="input-field" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="unisex">Unisex</option>
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="kids">Kids</option>
          </select>
          <input placeholder="Price" type="number" className="input-field" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <input placeholder="Discount %" type="number" className="input-field" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} />
          <input placeholder="Material" className="input-field" value={form.material} onChange={(e) => setForm({ ...form, material: e.target.value })} />
          <input placeholder="Image URLs (comma separated)" className="input-field sm:col-span-2" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} />
          <input placeholder="Size (e.g. M)" className="input-field" value={form.variantSize} onChange={(e) => setForm({ ...form, variantSize: e.target.value })} />
          <input placeholder="Color" className="input-field" value={form.variantColor} onChange={(e) => setForm({ ...form, variantColor: e.target.value })} />
          <input placeholder="Stock" type="number" className="input-field" value={form.variantStock} onChange={(e) => setForm({ ...form, variantStock: e.target.value })} />
          <button onClick={createProduct} className="btn-primary sm:col-span-2">Create Product</button>
          <p className="text-xs text-ink-soft sm:col-span-2">
            Note: this quick-add form creates one size/color variant. Use the API directly for products with multiple variants.
          </p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line dark:border-white/10 text-left eyebrow">
              <th className="py-3">Name</th>
              <th>Brand</th>
              <th>Price</th>
              <th>Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-b border-line dark:border-white/10">
                <td className="py-3">{p.name}</td>
                <td>{p.brand}</td>
                <td className="font-mono">${p.price.toFixed(2)}</td>
                <td className="font-mono">{p.totalStock}</td>
                <td>
                  <button onClick={() => deleteProduct(p._id)} aria-label="Deactivate">
                    <Trash2 size={14} className="text-brick" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
