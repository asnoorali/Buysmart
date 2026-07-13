'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, X, Tag } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchCart, updateCartItem, removeCartItem, applyCoupon } from '@/redux/slices/cartSlice';
import { pushToast } from '@/redux/slices/uiSlice';

export default function CartPage() {
  const dispatch = useAppDispatch();
  const { cart, totals, status } = useAppSelector((s) => s.cart);
  const user = useAppSelector((s) => s.auth.user);
  const [couponInput, setCouponInput] = useState('');

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [dispatch, user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl mb-4">Your bag is waiting</h1>
        <p className="text-ink-soft mb-6">Log in to view your cart and continue shopping.</p>
        <Link href="/login" className="btn-primary">Log In</Link>
      </div>
    );
  }

  const activeItems = cart?.items.filter((i) => !i.savedForLater) || [];
  const savedItems = cart?.items.filter((i) => i.savedForLater) || [];

  if (status === 'succeeded' && activeItems.length === 0 && savedItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl mb-4">Your bag is empty</h1>
        <p className="text-ink-soft mb-6">Find something you love.</p>
        <Link href="/products" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  const handleApplyCoupon = async () => {
    try {
      await dispatch(applyCoupon(couponInput)).unwrap();
      dispatch(pushToast({ message: 'Coupon applied.', type: 'success' }));
    } catch (err: any) {
      dispatch(pushToast({ message: err || 'Invalid coupon.', type: 'error' }));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-3 gap-10">
      <div className="lg:col-span-2">
        <h1 className="font-display text-4xl mb-8">Your Bag</h1>
        <div className="space-y-6">
          {activeItems.map((item) => (
            <div key={item._id} className="flex gap-4 border-b border-line dark:border-white/10 pb-6">
              <div className="relative w-24 h-32 shrink-0 bg-line/30 dark:bg-white/5">
                <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" />
              </div>
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between">
                  <div>
                    <p className="eyebrow mb-1">{item.product.brand}</p>
                    <Link href={`/products/${item.product.slug}`} className="font-medium hover:underline">
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-ink-soft dark:text-dark-text/60 mt-1">
                      {item.size} / {item.color}
                    </p>
                  </div>
                  <button onClick={() => dispatch(removeCartItem(item._id))} aria-label="Remove">
                    <X size={16} className="text-ink-soft" />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-auto pt-3">
                  <div className="flex items-center border border-line dark:border-white/20">
                    <button
                      onClick={() => dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity - 1 }))}
                      className="p-2"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button
                      onClick={() => dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity + 1 }))}
                      className="p-2"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <span className="font-mono text-sm">${(item.priceAtAdd * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="lg:col-span-1">
        <div className="border border-line dark:border-white/10 p-6 sticky top-24">
          <h2 className="eyebrow mb-5">Order Summary</h2>
          {totals && (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Subtotal</span>
                <span className="font-mono">${totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-brick">
                  <span>Discount</span>
                  <span className="font-mono">−${totals.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-soft">Shipping</span>
                <span className="font-mono">{totals.shippingCost === 0 ? 'Free' : `$${totals.shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Tax</span>
                <span className="font-mono">${totals.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-medium text-base pt-3 border-t border-line dark:border-white/10">
                <span>Total</span>
                <span className="font-mono">${totals.total.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 mt-5">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon code"
              className="input-field !py-2 text-xs"
            />
            <button onClick={handleApplyCoupon} className="btn-secondary !px-3 !py-2 shrink-0">
              <Tag size={14} />
            </button>
          </div>

          <Link href="/checkout" className="btn-primary w-full mt-6">
            Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
