'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { Category } from '@/types';
import { useAppDispatch } from '@/redux/hooks';
import { pushToast } from '@/redux/slices/uiSlice';

export default function AdminCategoriesPage() {
  const dispatch = useAppDispatch();
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', gender: 'unisex' });

  const load = () => {
    api.get('/categories').then(({ data }) => setCategories(data.data.categories));
  };

  useEffect(load, []);

  const createCategory = async () => {
    if (!form.name.trim()) {
      dispatch(pushToast({ message: 'Category name is required.', type: 'error' }));
      return;
    }
    try {
      await api.post('/categories', form);
      dispatch(pushToast({ message: 'Category created.', type: 'success' }));
      setShowForm(false);
      setForm({ name: '', gender: 'unisex' });
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await api.delete(`/categories/${id}`);
      dispatch(pushToast({ message: 'Category removed.', type: 'success' }));
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="eyebrow">{categories.length} Categories</p>
        <button onClick={() => setShowForm((v) => !v)} className="btn-secondary !px-4 !py-2 text-xs">
          <Plus size={14} /> New Category
        </button>
      </div>

      {showForm && (
        <div className="border border-line dark:border-white/10 p-6 mb-8 grid sm:grid-cols-2 gap-3">
          <input
            placeholder="Category name (e.g. Women's Jackets)"
            className="input-field"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <select
            className="input-field"
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
          >
            <option value="unisex">Unisex</option>
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="kids">Kids</option>
          </select>
          <button onClick={createCategory} className="btn-primary sm:col-span-2">
            Create Category
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line dark:border-white/10 text-left eyebrow">
              <th className="py-3">Name</th>
              <th>Gender</th>
              <th>Slug</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c._id} className="border-b border-line dark:border-white/10">
                <td className="py-3">{c.name}</td>
                <td className="capitalize">{c.gender}</td>
                <td className="font-mono text-xs text-ink-soft">{c.slug}</td>
                <td>
                  <button onClick={() => deleteCategory(c._id)} aria-label="Delete category">
                    <Trash2 size={14} className="text-brick" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories.length === 0 && <p className="text-sm text-ink-soft py-6">No categories yet. Create one to start adding products.</p>}
      </div>
    </div>
  );
}
