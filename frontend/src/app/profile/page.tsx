'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/redux/hooks';
import api, { getErrorMessage } from '@/lib/api';
import { Address } from '@/types';
import { pushToast } from '@/redux/slices/uiSlice';

export default function ProfilePage() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Address>({
    fullName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'US',
  });

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    api.get('/users/addresses').then(({ data }) => setAddresses(data.data.addresses));
  }, [user, router]);

  if (!user) return null;

  const addAddress = async () => {
    try {
      const { data } = await api.post('/users/addresses', form);
      setAddresses(data.data.addresses);
      setShowForm(false);
      setForm({ fullName: '', phone: '', line1: '', city: '', state: '', postalCode: '', country: 'US' });
      dispatch(pushToast({ message: 'Address added.', type: 'success' }));
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  const deleteAddress = async (id: string) => {
    try {
      const { data } = await api.delete(`/users/addresses/${id}`);
      setAddresses(data.data.addresses);
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-4xl mb-8">My Account</h1>

      <div className="mb-10 border border-line dark:border-white/10 p-6">
        <p className="eyebrow mb-3">Account Details</p>
        <p className="text-sm mb-1"><span className="text-ink-soft">Name:</span> {user.name}</p>
        <p className="text-sm mb-1"><span className="text-ink-soft">Email:</span> {user.email}</p>
        <p className="text-sm"><span className="text-ink-soft">Verified:</span> {user.isEmailVerified ? 'Yes' : 'No'}</p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <p className="eyebrow">Addresses</p>
          <button onClick={() => setShowForm((v) => !v)} className="eyebrow flex items-center gap-1 text-forest dark:text-brass">
            <Plus size={13} /> Add Address
          </button>
        </div>

        {showForm && (
          <div className="grid sm:grid-cols-2 gap-3 mb-6 border border-line dark:border-white/10 p-5">
            <input placeholder="Full name" className="input-field" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <input placeholder="Phone" className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input placeholder="Address line" className="input-field sm:col-span-2" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
            <input placeholder="City" className="input-field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input placeholder="State" className="input-field" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            <input placeholder="Postal code" className="input-field" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
            <input placeholder="Country" className="input-field" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            <button onClick={addAddress} className="btn-primary sm:col-span-2">Save Address</button>
          </div>
        )}

        <div className="space-y-3">
          {addresses.map((a) => (
            <div key={a._id} className="border border-line dark:border-white/10 p-4 flex justify-between items-start text-sm">
              <div>
                <p className="font-medium">{a.fullName} {a.isDefault && <span className="tag tag-outline text-[10px] ml-2">Default</span>}</p>
                <p className="text-ink-soft dark:text-dark-text/60">{a.line1}, {a.city}, {a.state} {a.postalCode}</p>
                <p className="text-ink-soft dark:text-dark-text/60">{a.phone}</p>
              </div>
              <button onClick={() => deleteAddress(a._id!)} aria-label="Delete address">
                <Trash2 size={15} className="text-brick" />
              </button>
            </div>
          ))}
          {addresses.length === 0 && !showForm && (
            <p className="text-sm text-ink-soft">No saved addresses yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
