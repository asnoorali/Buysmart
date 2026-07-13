'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchProducts, fetchRecommendations, fetchRecentlyViewed } from '@/redux/slices/productSlice';
import ProductCard from '@/components/ProductCard';
import ProductRail from '@/components/ProductRail';

export default function HomePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { list, recommendations, recentlyViewed } = useAppSelector((s) => s.products);

  useEffect(() => {
    dispatch(fetchProducts({ tag: 'featured', limit: '8' }));
    dispatch(fetchRecommendations());
    if (user) dispatch(fetchRecentlyViewed());
  }, [dispatch, user]);

  return (
    <div>
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-16 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 relative aspect-[4/5] lg:aspect-[16/11] overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=1400"
            alt="Fall collection lookbook"
            fill
            priority
            className="object-cover"
          />
          <span className="absolute bottom-5 left-5 tag">Fall / Winter</span>
        </div>
        <div className="lg:col-span-5 animate-fadeUp">
          <p className="eyebrow mb-4">The New Season</p>
          <h1 className="font-display text-5xl lg:text-6xl leading-[1.05] mb-6">
            Dress like you <em className="italic">mean it</em>.
          </h1>
          <p className="text-ink-soft dark:text-dark-text/70 mb-8 max-w-sm">
            Considered fits, fast checkout, and sizing you can trust before you buy — every
            recommendation shaped by what you actually wear.
          </p>
          <Link href="/products" className="btn-primary">
            Shop the Edit <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Recommended for you / Trending */}
      <ProductRail
        title={user ? 'Recommended For You' : 'Trending Now'}
        eyebrow={user ? 'Shaped by your browsing' : 'What everyone is wearing'}
        products={user ? recommendations : list}
      />

      {recentlyViewed.length > 0 && (
        <ProductRail title="Recently Viewed" eyebrow="Pick up where you left off" products={recentlyViewed} />
      )}

      {/* Featured grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="eyebrow mb-2">Editor&rsquo;s Picks</p>
            <h2 className="font-display text-3xl">Featured This Week</h2>
          </div>
          <Link href="/products" className="eyebrow hover:text-forest dark:hover:text-brass hidden sm:flex items-center gap-1">
            View All <ArrowRight size={13} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
          {list.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>

      {/* Category banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 grid md:grid-cols-2 gap-5">
        {[
          { label: "Women's", img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900', href: '/products?gender=women' },
          { label: "Men's", img: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=900', href: '/products?gender=men' },
        ].map((c) => (
          <Link key={c.label} href={c.href} className="relative aspect-[16/9] overflow-hidden group">
            <Image src={c.img} alt={c.label} fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-ink/20 flex items-end p-6">
              <span className="font-display italic text-3xl text-paper">{c.label}</span>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
