'use client';

import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { useAppDispatch } from '@/redux/hooks';
import { pushToast } from '@/redux/slices/uiSlice';

interface AdminOrder {
  _id: string;
  orderNumber: string;
  user: { name: string; email: string };
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
}

const STATUSES = ['processing', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned'];

export default function AdminOrdersPage() {
  const dispatch = useAppDispatch();
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const load = () => {
    api.get('/orders').then(({ data }) => setOrders(data.data.orders));
  };

  useEffect(load, []);

  const updateStatus = async (id: string, orderStatus: string) => {
    try {
      await api.patch(`/orders/${id}/status`, { orderStatus });
      dispatch(pushToast({ message: 'Order status updated.', type: 'success' }));
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line dark:border-white/10 text-left eyebrow">
            <th className="py-3">Order</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Payment</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id} className="border-b border-line dark:border-white/10">
              <td className="py-3 font-mono text-xs">{o.orderNumber}</td>
              <td>{o.user?.name}</td>
              <td className="font-mono">${o.totalAmount.toFixed(2)}</td>
              <td className="capitalize">{o.paymentStatus}</td>
              <td>
                <select
                  value={o.orderStatus}
                  onChange={(e) => updateStatus(o._id, e.target.value)}
                  className="input-field !py-1.5 text-xs w-auto"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
