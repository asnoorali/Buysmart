'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDarkMode } from '@/redux/slices/uiSlice';

export default function DarkModeController() {
  const dispatch = useAppDispatch();
  const darkMode = useAppSelector((s) => s.ui.darkMode);

  // Restore saved preference (or system preference) on first load
  useEffect(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) {
      dispatch(setDarkMode(saved === 'true'));
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      dispatch(setDarkMode(true));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply the class + persist whenever it changes
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  return null;
}
