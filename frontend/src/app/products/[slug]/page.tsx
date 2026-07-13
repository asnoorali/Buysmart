'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Star, Truck, RotateCcw, Shirt } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { Product } from '@/types';
import PriceTag from '@/components/PriceTag';
import ProductRail from '@/components/ProductRail';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { addToCart, fetchCart } from '@/redux/slices/cartSlice';
import { pushToast } from '@/redux/slices/uiSlice';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);

  const [product, setProduct] = useState<Product | null>(null);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [fbt, setFbt] = useState<Product[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/products/${slug}`);
      setProduct(data.data.product);
      setSimilar(data.data.similarProducts);
      const firstVariant = data.data.product.variants[0];
      if (firstVariant) {
        setSelectedSize(firstVariant.size);
        setSelectedColor(firstVariant.color);
      }
      api
        .get(`/products/${data.data.product._id}/frequently-bought-together`)
        .then(({ data: fbtData }) => setFbt(fbtData.data.suggestions))
        .catch(() => {});
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-20 text-sm text-ink-soft">Loading...</div>;
  if (!product) return <div className="max-w-7xl mx-auto px-4 py-20 text-sm">Product not found.</div>;

  const sizes = Array.from(new Set(product.variants.map((v) => v.size)));
  const colors = Array.from(new Set(product.variants.map((v) => v.color)));
  const activeVariant = product.variants.find((v) => v.size === selectedSize && v.color === selectedColor);

  const handleAddToCart = async () => {
    if (!user) {
      dispatch(pushToast({ message: 'Please log in to add items to your cart.', type: 'info' }));
      return;
    }
    if (!activeVariant) {
      dispatch(pushToast({ message: 'Please select a size and color.', type: 'error' }));
      return;
    }
    try {
      await dispatch(
        addToCart({ productId: product._id, variantId: activeVariant._id, quantity: 1 })
      ).unwrap();
      dispatch(pushToast({ message: 'Added to cart.', type: 'success' }));
      dispatch(fetchCart());
    } catch (err: any) {
      dispatch(pushToast({ message: err || 'Could not add to cart.', type: 'error' }));
    }
  };

  const submitReview = async () => {
    try {
      await api.post(`/products/${product._id}/reviews`, reviewForm);
      dispatch(pushToast({ message: 'Review submitted. Thank you!', type: 'success' }));
      setReviewForm({ rating: 5, title: '', comment: '' });
      load();
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-2 gap-10">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[3/4] bg-line/30 dark:bg-white/5 overflow-hidden mb-3">
            <Image src={product.images[activeImage]} alt={product.name} fill className="object-cover" />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setActiveImage(i)}
                  className={`relative w-16 h-20 shrink-0 overflow-hidden border ${
                    activeImage === i ? 'border-ink dark:border-dark-text' : 'border-transparent'
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="eyebrow mb-2">{product.brand}</p>
          <h1 className="font-display text-4xl mb-3">{product.name}</h1>
          <div className="flex items-center gap-3 mb-5">
            <PriceTag price={product.price} discountPercent={product.discountPercent} discountedPrice={product.discountedPrice} />
            {product.ratingCount > 0 && (
              <span className="flex items-center gap-1 text-sm text-ink-soft dark:text-dark-text/60">
                <Star size={13} className="fill-brass text-brass" />
                {product.ratingAverage.toFixed(1)} ({product.ratingCount})
              </span>
            )}
          </div>

          <p className="text-sm text-ink-soft dark:text-dark-text/70 mb-8 max-w-md">{product.description}</p>

          {/* Color */}
          <div className="mb-6">
            <p className="eyebrow mb-3">Color: {selectedColor}</p>
            <div className="flex gap-2">
              {colors.map((c) => {
                const variant = product.variants.find((v) => v.color === c);
                return (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    style={{ backgroundColor: variant?.colorHex || '#ccc' }}
                    className={`w-8 h-8 rounded-full border-2 ${
                      selectedColor === c ? 'border-forest dark:border-brass' : 'border-transparent'
                    }`}
                    aria-label={c}
                  />
                );
              })}
            </div>
          </div>

          {/* Size */}
          <div className="mb-8">
            <p className="eyebrow mb-3">Size</p>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => {
                const variant = product.variants.find((v) => v.size === s && v.color === selectedColor);
                const outOfStock = !variant || variant.stock === 0;
                return (
                  <button
                    key={s}
                    disabled={outOfStock}
                    onClick={() => setSelectedSize(s)}
                    className={`px-4 py-2 text-sm border ${
                      selectedSize === s
                        ? 'bg-ink text-paper border-ink dark:bg-dark-text dark:text-dark-bg'
                        : 'border-line dark:border-white/20'
                    } ${outOfStock ? 'opacity-30 cursor-not-allowed line-through' : ''}`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 mb-8">
            <button onClick={handleAddToCart} className="btn-primary flex-1">
              Add to Cart
            </button>
            <button className="btn-secondary" title="Virtual Try-On (coming soon)">
              <Shirt size={16} /> Try On
            </button>
          </div>

          <div className="border-t border-line dark:border-white/10 pt-5 space-y-3 text-sm text-ink-soft dark:text-dark-text/70">
            <p className="flex items-center gap-2">
              <Truck size={15} /> Free shipping on orders over $75
            </p>
            <p className="flex items-center gap-2">
              <RotateCcw size={15} /> Free returns within 30 days
            </p>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-line dark:border-white/10">
        <h2 className="font-display text-2xl mb-6">Customer Reviews</h2>

        {user && (
          <div className="mb-10 max-w-md space-y-3">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setReviewForm({ ...reviewForm, rating: n })}>
                  <Star size={18} className={n <= reviewForm.rating ? 'fill-brass text-brass' : 'text-line'} />
                </button>
              ))}
            </div>
            <input
              placeholder="Review title (optional)"
              value={reviewForm.title}
              onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              className="input-field"
            />
            <textarea
              placeholder="Share your thoughts..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="input-field min-h-[80px]"
            />
            <button onClick={submitReview} className="btn-secondary !px-5 !py-2 text-xs">
              Submit Review
            </button>
          </div>
        )}

        {product.reviews && product.reviews.length > 0 ? (
          <div className="space-y-6 max-w-2xl">
            {product.reviews.map((r) => (
              <div key={r._id} className="border-b border-line dark:border-white/10 pb-5">
                <div className="flex items-center gap-2 mb-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={12} className={i < r.rating ? 'fill-brass text-brass' : 'text-line'} />
                  ))}
                  <span className="text-sm font-medium">{r.title}</span>
                </div>
                <p className="text-sm text-ink-soft dark:text-dark-text/70">{r.comment}</p>
                <p className="text-xs text-ink-soft dark:text-dark-text/50 mt-1 font-mono">— {r.user.name}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-soft">No reviews yet. Be the first to share your thoughts.</p>
        )}
      </section>

      {fbt.length > 0 && (
        <ProductRail title="Frequently Bought Together" eyebrow="Complete the look" products={fbt} />
      )}

      <ProductRail title="You May Also Like" eyebrow="Similar styles" products={similar} />
    </div>
  );
}
