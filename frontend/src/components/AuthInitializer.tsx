'use client';

import { useEffect } from 'react';
import { useAppDispatch } from '@/redux/hooks';
import { fetchMe } from '@/redux/slices/authSlice';

export default function AuthInitializer() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('token')) {
      dispatch(fetchMe());
    }
  }, [dispatch]);

  return null;
}
