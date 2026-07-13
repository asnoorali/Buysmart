'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Heart, Star } from 'lucide-react';
import { Product } from '@/types';
import PriceTag from './PriceTag';
import api from '@/lib/api';
import { useAppSelector } from '@/redux/hooks';

export default function ProductCard({ product }: { product: Product }) {
  const [wishlisted, setWishlisted] = useState(false);
  const user = useAppSelector((s) => s.auth.user);

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      if (wishlisted) {
        await api.delete(`/users/wishlist/${product._id}`);
      } else {
        await api.post(`/users/wishlist/${product._id}`);
      }
      setWishlisted(!wishlisted);
    } catch {
      // silently ignore for now
    }
  };

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-line/40 dark:bg-white/5">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {product.images[1] && (
          <Image
            src={product.images[1]}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        <button
          onClick={toggleWishlist}
          aria-label="Add to wishlist"
          className="absolute top-3 right-3 p-2 bg-paper/90 dark:bg-dark-bg/90 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Heart size={16} className={wishlisted ? 'fill-brick text-brick' : 'text-ink dark:text-dark-text'} />
        </button>
        {product.isNewArrival && (
          <span className="absolute top-3 left-3 tag tag-outline bg-paper dark:bg-dark-bg text-[10px]">New</span>
        )}
      </div>
      <div className="mt-3 space-y-1">
        <p className="eyebrow">{product.brand}</p>
        <h3 className="font-body text-sm text-ink dark:text-dark-text leading-snug">{product.name}</h3>
        <div className="flex items-center justify-between pt-1">
          <PriceTag
            price={product.price}
            discountPercent={product.discountPercent}
            discountedPrice={product.discountedPrice}
            size="sm"
          />
          {product.ratingCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-ink-soft dark:text-dark-text/60">
              <Star size={12} className="fill-brass text-brass" />
              {product.ratingAverage.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
