'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import api, { getErrorMessage } from '@/lib/api';
import { useAppDispatch } from '@/redux/hooks';
import { pushToast } from '@/redux/slices/uiSlice';

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      if (typeof window !== 'undefined') localStorage.setItem('token', data.token);
      dispatch(pushToast({ message: 'Password reset. You are now logged in.', type: 'success' }));
      router.push('/');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-20">
      <h1 className="font-display text-4xl mb-6">Set New Password</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          placeholder="New password (min. 8 characters)"
          required
          className="input-field"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-sm text-brick">{error}</p>}
        <button type="submit" className="btn-primary w-full">
          Reset Password
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordInner />
    </Suspense>
  );
}
