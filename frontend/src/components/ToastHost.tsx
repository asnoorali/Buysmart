'use client';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { dismissToast } from '@/redux/slices/uiSlice';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function ToastHost() {
  const toasts = useAppSelector((s) => s.ui.toasts);
  const dispatch = useAppDispatch();

  const icon = {
    success: <CheckCircle2 size={16} className="text-forest dark:text-brass" />,
    error: <AlertCircle size={16} className="text-brick" />,
    info: <Info size={16} className="text-ink-soft" />,
  };

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-[min(360px,90vw)]">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex items-start gap-2 bg-paper dark:bg-dark-surface border border-line dark:border-white/10 shadow-lg px-4 py-3 text-sm"
          >
            {icon[t.type]}
            <p className="flex-1 text-ink dark:text-dark-text">{t.message}</p>
            <button onClick={() => dispatch(dismissToast(t.id))} aria-label="Dismiss">
              <X size={14} className="text-ink-soft" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
