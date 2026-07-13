'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/redux/hooks';
import api from '@/lib/api';
import { Product } from '@/types';
import ProductCard from '@/components/ProductCard';

export default function WishlistPage() {
  const user = useAppSelector((s) => s.auth.user);
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    api.get('/users/wishlist').then(({ data }) => {
      setProducts(data.data.wishlist);
      setLoading(false);
    });
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-4xl mb-8">Wishlist</h1>
      {loading && <p className="text-sm text-ink-soft">Loading...</p>}
      {!loading && products.length === 0 && <p className="text-sm text-ink-soft">Your wishlist is empty.</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </div>
  );
}
