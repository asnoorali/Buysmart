'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  statusBreakdown: { _id: string; count: number }[];
  topProducts: { _id: string; name: string; purchaseCount: number }[];
  salesTrend: { _id: string; revenue: number; orders: number }[];
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setStats(data.data));
  }, []);

  if (!stats) return <p className="text-sm text-ink-soft">Loading...</p>;

  const cards = [
    { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}` },
    { label: 'Total Orders', value: stats.totalOrders },
    { label: 'Total Products', value: stats.totalProducts },
    { label: 'Total Customers', value: stats.totalUsers },
  ];

  const maxRevenue = Math.max(...stats.salesTrend.map((d) => d.revenue), 1);

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {cards.map((c) => (
          <div key={c.label} className="border border-line dark:border-white/10 p-5">
            <p className="eyebrow mb-2">{c.label}</p>
            <p className="font-display text-3xl">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <p className="eyebrow mb-4">Sales Trend (30 days)</p>
          <div className="flex items-end gap-1 h-40 border-b border-line dark:border-white/10">
            {stats.salesTrend.map((d) => (
              <div
                key={d._id}
                className="flex-1 bg-forest dark:bg-brass min-w-[4px]"
                style={{ height: `${(d.revenue / maxRevenue) * 100}%` }}
                title={`${d._id}: $${d.revenue.toFixed(2)}`}
              />
            ))}
            {stats.salesTrend.length === 0 && <p className="text-xs text-ink-soft">No sales data yet.</p>}
          </div>
        </div>

        <div>
          <p className="eyebrow mb-4">Order Status Breakdown</p>
          <div className="space-y-2">
            {stats.statusBreakdown.map((s) => (
              <div key={s._id} className="flex justify-between text-sm border-b border-line dark:border-white/10 pb-2 capitalize">
                <span>{s._id}</span>
                <span className="font-mono">{s.count}</span>
              </div>
            ))}
          </div>

          <p className="eyebrow mb-4 mt-8">Top Products</p>
          <div className="space-y-2">
            {stats.topProducts.map((p) => (
              <div key={p._id} className="flex justify-between text-sm border-b border-line dark:border-white/10 pb-2">
                <span>{p.name}</span>
                <span className="font-mono">{p.purchaseCount} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
