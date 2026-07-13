'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAppSelector } from '@/redux/hooks';

const TABS = [
  { label: 'Dashboard', href: '/admin' },
  { label: 'Products', href: '/admin/products' },
  { label: 'Categories', href: '/admin/categories' },
  { label: 'Orders', href: '/admin/orders' },
  { label: 'Users', href: '/admin/users' },
  { label: 'Coupons', href: '/admin/coupons' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = useAppSelector((s) => s.auth.user);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (user && user.role !== 'admin') router.push('/');
  }, [user, router]);

  if (!user || user.role !== 'admin') {
    return <div className="max-w-lg mx-auto px-4 py-24 text-center text-sm text-ink-soft">Admin access required.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-4xl mb-6">Admin Dashboard</h1>
      <nav className="flex gap-6 border-b border-line dark:border-white/10 mb-8">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`eyebrow pb-3 border-b-2 -mb-px ${
              pathname === t.href ? 'border-forest dark:border-brass text-forest dark:text-brass' : 'border-transparent'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
