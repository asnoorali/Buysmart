'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchCart } from '@/redux/slices/cartSlice';
import { pushToast } from '@/redux/slices/uiSlice';
import api, { getErrorMessage } from '@/lib/api';
import { Address } from '@/types';
import StripePaymentForm from '@/components/StripePaymentForm';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

export default function CheckoutPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((s) => s.auth.user);
  const { cart, totals } = useAppSelector((s) => s.cart);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [newAddress, setNewAddress] = useState<Address>({
    fullName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'US',
  });
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [step, setStep] = useState<'address' | 'payment'>('address');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!user) return;
    dispatch(fetchCart());
    api.get('/users/addresses').then(({ data }) => {
      setAddresses(data.data.addresses);
      const def = data.data.addresses.find((a: Address) => a.isDefault) || data.data.addresses[0];
      if (def) setSelectedAddressId(def._id!);
      else setShowNewAddressForm(true);
    });
  }, [dispatch, user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl mb-4">Log in to check out</h1>
      </div>
    );
  }

  const saveAndProceed = async () => {
    let addressToUse: Address | undefined;
    if (showNewAddressForm) {
      try {
        const { data } = await api.post('/users/addresses', newAddress);
        addressToUse = data.data.addresses[data.data.addresses.length - 1];
      } catch (err) {
        dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
        return;
      }
    } else {
      addressToUse = addresses.find((a) => a._id === selectedAddressId);
    }

    if (!addressToUse) {
      dispatch(pushToast({ message: 'Please select or add a shipping address.', type: 'error' }));
      return;
    }

    try {
      const { data } = await api.post('/payments/create-intent');
      setClientSecret(data.data.clientSecret);
      setStep('payment');
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    }
  };

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    setPlacing(true);
    const addressToUse = showNewAddressForm ? newAddress : addresses.find((a) => a._id === selectedAddressId);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: addressToUse,
        paymentMethod: 'card',
        stripePaymentIntentId: paymentIntentId,
      });
      dispatch(pushToast({ message: 'Order placed successfully!', type: 'success' }));
      router.push(`/orders/${data.data.order._id}`);
    } catch (err) {
      dispatch(pushToast({ message: getErrorMessage(err), type: 'error' }));
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid lg:grid-cols-3 gap-10">
      <div className="lg:col-span-2">
        <h1 className="font-display text-4xl mb-8">Checkout</h1>

        {step === 'address' && (
          <div className="space-y-6">
            <h2 className="eyebrow">Shipping Address</h2>
            {addresses.length > 0 && !showNewAddressForm && (
              <div className="space-y-3">
                {addresses.map((a) => (
                  <label
                    key={a._id}
                    className={`block border p-4 cursor-pointer text-sm ${
                      selectedAddressId === a._id ? 'border-forest dark:border-brass' : 'border-line dark:border-white/10'
                    }`}
                  >
                    <input
                      type="radio"
                      className="mr-2"
                      checked={selectedAddressId === a._id}
                      onChange={() => setSelectedAddressId(a._id!)}
                    />
                    {a.fullName} — {a.line1}, {a.city}, {a.state} {a.postalCode}
                  </label>
                ))}
                <button
                  onClick={() => setShowNewAddressForm(true)}
                  className="eyebrow text-forest dark:text-brass"
                >
                  + Add a new address
                </button>
              </div>
            )}

            {showNewAddressForm && (
              <div className="grid sm:grid-cols-2 gap-3">
                <input placeholder="Full name" className="input-field" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} />
                <input placeholder="Phone" className="input-field" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
                <input placeholder="Address line" className="input-field sm:col-span-2" value={newAddress.line1} onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })} />
                <input placeholder="City" className="input-field" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
                <input placeholder="State" className="input-field" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
                <input placeholder="Postal code" className="input-field" value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} />
                <input placeholder="Country" className="input-field" value={newAddress.country} onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })} />
              </div>
            )}

            <button onClick={saveAndProceed} className="btn-primary">
              Continue to Payment
            </button>
          </div>
        )}

        {step === 'payment' && clientSecret && (
          <div>
            <h2 className="eyebrow mb-5">Payment</h2>
            <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
              <StripePaymentForm onSuccess={handlePaymentSuccess} disabled={placing} />
            </Elements>
          </div>
        )}
      </div>

      <div className="border border-line dark:border-white/10 p-6 h-fit">
        <h2 className="eyebrow mb-4">Order Total</h2>
        {totals && (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink-soft">Subtotal</span><span className="font-mono">${totals.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-ink-soft">Shipping</span><span className="font-mono">{totals.shippingCost === 0 ? 'Free' : `$${totals.shippingCost.toFixed(2)}`}</span></div>
            <div className="flex justify-between"><span className="text-ink-soft">Tax</span><span className="font-mono">${totals.taxAmount.toFixed(2)}</span></div>
            <div className="flex justify-between font-medium text-base pt-3 border-t border-line dark:border-white/10"><span>Total</span><span className="font-mono">${totals.total.toFixed(2)}</span></div>
          </div>
        )}
        <p className="text-xs text-ink-soft dark:text-dark-text/50 mt-4">
          {cart?.items.filter((i) => !i.savedForLater).length} item(s) in your bag
        </p>
      </div>
    </div>
  );
}
