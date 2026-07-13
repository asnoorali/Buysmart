'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { register } from '@/redux/slices/authSlice';
import { pushToast } from '@/redux/slices/uiSlice';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const dispatch = useAppDispatch();
  const router = useRouter();
  const status = useAppSelector((s) => s.auth.status);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) {
      dispatch(pushToast({ message: 'Password must be at least 8 characters.', type: 'error' }));
      return;
    }
    try {
      await dispatch(register(form)).unwrap();
      dispatch(pushToast({ message: 'Account created. Check your email to verify.', type: 'success' }));
      router.push('/');
    } catch (err: any) {
      dispatch(pushToast({ message: err || 'Registration failed.', type: 'error' }));
    }
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-20">
      <h1 className="font-display text-4xl mb-2">Create Account</h1>
      <p className="text-ink-soft dark:text-dark-text/70 mb-8 text-sm">
        Join for personalized recommendations and faster checkout.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          placeholder="Full name"
          required
          className="input-field"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="email"
          placeholder="Email"
          required
          className="input-field"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password (min. 8 characters)"
          required
          className="input-field"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">
          {status === 'loading' ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <p className="text-sm text-ink-soft dark:text-dark-text/70 mt-6 text-center">
        Already have an account?{' '}
        <Link href="/login" className="text-forest dark:text-brass underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
