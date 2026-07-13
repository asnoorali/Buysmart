'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { useAppDispatch } from '@/redux/hooks';
import { pushToast } from '@/redux/slices/uiSlice';

interface Coupon {
  _id: string;
  code: string;
  discountType: string;
  discountValue: number;
  validUntil: string;
  usedCount: number;
  usageLimit: number | null;
  isActive: boolean;
}

const emptyForm = { code: '', discountType: 'percentage', discountValue: '', minPurchaseAmount: '0', validUntil: '' };

export default function AdminCouponsPage() {
  const dispatch = useAppDispatch();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = () => {
    api.get('/coupons').then(({ data }) => setCoupons(data.data.coupons));
  };

  useEffect(load, []);

  const createCoupon = async () => {
    try {
      await api.post('/coupons', {
        code: form.code,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minPurchaseAmount: Number(form.minPurchaseAmount),
        validUntil: form.validUntil,
      });
      dispatch(pushToast({ message: 'Coupon created.', type: 'success' }));
      setShowForm(false);
      setForm(emptyForm);
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  const deleteCoupon = async (id: string) => {
    try {
      await api.delete(`/coupons/${id}`);
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="eyebrow">{coupons.length} Coupons</p>
        <button onClick={() => setShowForm((v) => !v)} className="btn-secondary !px-4 !py-2 text-xs">
          <Plus size={14} /> New Coupon
        </button>
      </div>

      {showForm && (
        <div className="border border-line dark:border-white/10 p-6 mb-8 grid sm:grid-cols-2 gap-3">
          <input placeholder="Code (e.g. SAVE20)" className="input-field" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <select className="input-field" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed Amount</option>
          </select>
          <input placeholder="Discount value" type="number" className="input-field" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
          <input placeholder="Min purchase amount" type="number" className="input-field" value={form.minPurchaseAmount} onChange={(e) => setForm({ ...form, minPurchaseAmount: e.target.value })} />
          <input placeholder="Valid until" type="date" className="input-field sm:col-span-2" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
          <button onClick={createCoupon} className="btn-primary sm:col-span-2">Create Coupon</button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line dark:border-white/10 text-left eyebrow">
              <th className="py-3">Code</th>
              <th>Discount</th>
              <th>Used</th>
              <th>Expires</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c._id} className="border-b border-line dark:border-white/10">
                <td className="py-3 font-mono">{c.code}</td>
                <td>{c.discountType === 'percentage' ? `${c.discountValue}%` : `$${c.discountValue}`}</td>
                <td className="font-mono">{c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ''}</td>
                <td>{new Date(c.validUntil).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => deleteCoupon(c._id)} aria-label="Delete">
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
