'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/redux/hooks';
import api from '@/lib/api';
import { Order } from '@/types';

const STATUS_COLOR: Record<string, string> = {
  processing: 'tag-outline',
  confirmed: 'tag-outline',
  shipped: 'tag-outline',
  delivered: '',
  cancelled: 'tag-sale',
  returned: 'tag-sale',
};

export default function OrdersPage() {
  const user = useAppSelector((s) => s.auth.user);
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    api.get('/orders/my-orders').then(({ data }) => {
      setOrders(data.data.orders);
      setLoading(false);
    });
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-4xl mb-8">Order History</h1>

      {loading && <p className="text-sm text-ink-soft">Loading...</p>}
      {!loading && orders.length === 0 && <p className="text-sm text-ink-soft">You haven&rsquo;t placed any orders yet.</p>}

      <div className="space-y-4">
        {orders.map((o) => (
          <Link
            key={o._id}
            href={`/orders/${o._id}`}
            className="block border border-line dark:border-white/10 p-5 hover:border-forest dark:hover:border-brass transition-colors"
          >
            <div className="flex justify-between items-start flex-wrap gap-2">
              <div>
                <p className="font-mono text-xs text-ink-soft dark:text-dark-text/60 mb-1">{o.orderNumber}</p>
                <p className="text-sm text-ink-soft dark:text-dark-text/60">
                  {new Date(o.createdAt).toLocaleDateString()} · {o.items.length} item(s)
                </p>
              </div>
              <div className="text-right">
                <span className={`tag ${STATUS_COLOR[o.orderStatus]} mb-1 inline-block capitalize`}>
                  {o.orderStatus}
                </span>
                <p className="font-mono text-sm">${o.totalAmount.toFixed(2)}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
