'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import api, { getErrorMessage } from '@/lib/api';

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    api
      .post('/auth/verify-email', { token })
      .then(() => setStatus('success'))
      .catch((err) => {
        setError(getErrorMessage(err));
        setStatus('error');
      });
  }, [token]);

  return (
    <div className="max-w-sm mx-auto px-4 py-24 text-center">
      <h1 className="font-display text-3xl mb-4">
        {status === 'verifying' && 'Verifying your email...'}
        {status === 'success' && 'Email Verified'}
        {status === 'error' && 'Verification Failed'}
      </h1>
      {status === 'error' && <p className="text-sm text-brick">{error}</p>}
      {status === 'success' && <p className="text-sm text-ink-soft">You can now enjoy full access to your account.</p>}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailInner />
    </Suspense>
  );
}
