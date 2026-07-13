'use client';

import { useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-sm mx-auto px-4 py-20">
      <h1 className="font-display text-4xl mb-2">Reset Password</h1>
      {sent ? (
        <p className="text-sm text-ink-soft dark:text-dark-text/70 mt-6">
          If an account exists for that email, a reset link has been sent.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          <p className="text-sm text-ink-soft dark:text-dark-text/70">
            Enter your email and we&rsquo;ll send you a reset link.
          </p>
          <input
            type="email"
            placeholder="Email"
            required
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error && <p className="text-sm text-brick">{error}</p>}
          <button type="submit" className="btn-primary w-full">
            Send Reset Link
          </button>
        </form>
      )}
    </div>
  );
}
