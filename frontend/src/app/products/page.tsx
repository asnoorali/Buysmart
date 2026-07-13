'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchProducts } from '@/redux/slices/productSlice';
import ProductCard from '@/components/ProductCard';

const SORT_OPTIONS = [
  { value: '', label: 'Newest' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'popular', label: 'Best Selling' },
];

const GENDERS = ['men', 'women', 'unisex'];
const TAGS = [
  { value: 'new-arrival', label: 'New Arrival' },
  { value: 'best-seller', label: 'Best Seller' },
];

function ProductsPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { list, total, totalPages, status } = useAppSelector((s) => s.products);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

  const q = searchParams.get('q') || '';
  const gender = searchParams.get('gender') || '';
  const tag = searchParams.get('tag') || '';
  const sort = searchParams.get('sort') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    dispatch(
      fetchProducts({
        q: q || undefined,
        gender: gender || undefined,
        tag: tag || undefined,
        sort: sort || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        page: String(page),
        limit: '20',
      })
    );
  }, [dispatch, q, gender, tag, sort, minPrice, maxPrice, page]);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    setPage(1);
    router.push(`/products?${params.toString()}`);
  };

  const clearFilters = () => router.push('/products');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="eyebrow mb-2">{total} Results</p>
          <h1 className="font-display text-4xl">{q ? `“${q}”` : 'Shop All'}</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="btn-secondary !px-4 !py-2 text-xs"
          >
            <SlidersHorizontal size={14} /> Filters
          </button>
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="input-field !py-2 text-xs w-auto"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtersOpen && (
        <div className="mb-8 p-5 border border-line dark:border-white/10 flex flex-wrap gap-8">
          <div>
            <p className="eyebrow mb-3">Gender</p>
            <div className="flex gap-2">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  onClick={() => updateParam('gender', gender === g ? '' : g)}
                  className={`text-xs px-3 py-1.5 border capitalize ${
                    gender === g ? 'bg-ink text-paper border-ink dark:bg-dark-text dark:text-dark-bg' : 'border-line dark:border-white/20'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-3">Tag</p>
            <div className="flex gap-2">
              {TAGS.map((t) => (
                <button
                  key={t.value}
                  onClick={() => updateParam('tag', tag === t.value ? '' : t.value)}
                  className={`text-xs px-3 py-1.5 border ${
                    tag === t.value ? 'bg-ink text-paper border-ink dark:bg-dark-text dark:text-dark-bg' : 'border-line dark:border-white/20'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-3">Price Range</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                defaultValue={minPrice}
                onBlur={(e) => updateParam('minPrice', e.target.value)}
                className="input-field !py-1.5 w-20 text-xs"
              />
              <span className="text-ink-soft">–</span>
              <input
                type="number"
                placeholder="Max"
                defaultValue={maxPrice}
                onBlur={(e) => updateParam('maxPrice', e.target.value)}
                className="input-field !py-1.5 w-20 text-xs"
              />
            </div>
          </div>
          {(gender || tag || minPrice || maxPrice || q) && (
            <button onClick={clearFilters} className="eyebrow flex items-center gap-1 self-end text-brick">
              <X size={13} /> Clear All
            </button>
          )}
        </div>
      )}

      {status === 'loading' && <p className="text-ink-soft text-sm">Loading...</p>}
      {status === 'succeeded' && list.length === 0 && (
        <p className="text-ink-soft text-sm py-20 text-center">
          No products matched your search. Try adjusting your filters.
        </p>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-10">
        {list.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-14">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => setPage(n)}
              className={`w-8 h-8 text-xs ${page === n ? 'bg-ink text-paper dark:bg-dark-text dark:text-dark-bg' : 'border border-line dark:border-white/20'}`}
            >
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-10 text-sm text-ink-soft">Loading...</div>}>
      <ProductsPageInner />
    </Suspense>
  );
}
