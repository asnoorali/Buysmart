'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { login } from '@/redux/slices/authSlice';
import { pushToast } from '@/redux/slices/uiSlice';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const dispatch = useAppDispatch();
  const router = useRouter();
  const status = useAppSelector((s) => s.auth.status);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dispatch(login(form)).unwrap();
      dispatch(pushToast({ message: 'Welcome back.', type: 'success' }));
      router.push('/');
    } catch (err: any) {
      dispatch(pushToast({ message: err || 'Login failed.', type: 'error' }));
    }
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-20">
      <h1 className="font-display text-4xl mb-2">Welcome Back</h1>
      <p className="text-ink-soft dark:text-dark-text/70 mb-8 text-sm">Log in to continue shopping.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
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
          placeholder="Password"
          required
          className="input-field"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <div className="text-right">
          <Link href="/forgot-password" className="text-xs text-ink-soft hover:text-forest dark:hover:text-brass">
            Forgot password?
          </Link>
        </div>
        <button type="submit" disabled={status === 'loading'} className="btn-primary w-full">
          {status === 'loading' ? 'Logging in...' : 'Log In'}
        </button>
      </form>
      <p className="text-sm text-ink-soft dark:text-dark-text/70 mt-6 text-center">
        Don&rsquo;t have an account?{' '}
        <Link href="/register" className="text-forest dark:text-brass underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
