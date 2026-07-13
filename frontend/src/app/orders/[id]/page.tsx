'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import api, { getErrorMessage } from '@/lib/api';
import { Order } from '@/types';
import { useAppDispatch } from '@/redux/hooks';
import { pushToast } from '@/redux/slices/uiSlice';

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.data.order))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const cancelOrder = async () => {
    try {
      await api.patch(`/orders/${id}/cancel`);
      dispatch(pushToast({ message: 'Order cancelled.', type: 'success' }));
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-20 text-sm text-ink-soft">Loading...</div>;
  if (!order) return <div className="max-w-3xl mx-auto px-4 py-20 text-sm">Order not found.</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <p className="eyebrow mb-2">Order {order.orderNumber}</p>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
        <h1 className="font-display text-4xl capitalize">{order.orderStatus}</h1>
        {['processing', 'confirmed'].includes(order.orderStatus) && (
          <button onClick={cancelOrder} className="btn-secondary !px-4 !py-2 text-xs">
            Cancel Order
          </button>
        )}
      </div>

      <div className="space-y-4 mb-10">
        {order.items.map((item, i) => (
          <div key={i} className="flex gap-4 border-b border-line dark:border-white/10 pb-4">
            <div className="relative w-16 h-20 shrink-0 bg-line/30 dark:bg-white/5">
              <Image src={item.image} alt={item.name} fill className="object-cover" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{item.name}</p>
              <p className="text-xs text-ink-soft dark:text-dark-text/60">
                {item.size} / {item.color} × {item.quantity}
              </p>
            </div>
            <span className="font-mono text-sm">${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-8">
        <div>
          <p className="eyebrow mb-3">Shipping To</p>
          <p className="text-sm text-ink-soft dark:text-dark-text/70">
            {order.shippingAddress.fullName}
            <br />
            {order.shippingAddress.line1}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
          </p>
        </div>
        <div>
          <p className="eyebrow mb-3">Order Summary</p>
          <div className="text-sm space-y-1">
            <div className="flex justify-between"><span className="text-ink-soft">Subtotal</span><span className="font-mono">${order.itemsSubtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-ink-soft">Shipping</span><span className="font-mono">${order.shippingCost.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-ink-soft">Tax</span><span className="font-mono">${order.taxAmount.toFixed(2)}</span></div>
            <div className="flex justify-between font-medium pt-2 border-t border-line dark:border-white/10"><span>Total</span><span className="font-mono">${order.totalAmount.toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
