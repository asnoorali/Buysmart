'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search, Heart, ShoppingBag, User, Menu, X, Moon, Sun } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { toggleDarkMode } from '@/redux/slices/uiSlice';
import { logout } from '@/redux/slices/authSlice';

const NAV_LINKS = [
  { label: 'New Arrivals', href: '/products?tag=new-arrival' },
  { label: 'Women', href: '/products?gender=women' },
  { label: 'Men', href: '/products?gender=men' },
  { label: 'Sneakers', href: '/products?q=sneakers' },
  { label: 'Accessories', href: '/products?q=accessories' },
];

export default function Navbar() {
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const darkMode = useAppSelector((s) => s.ui.darkMode);
  const cartCount = useAppSelector(
    (s) => s.cart.cart?.items.filter((i) => !i.savedForLater).reduce((n, i) => n + i.quantity, 0) || 0
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) router.push(`/products?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50 bg-paper/95 dark:bg-dark-bg/95 backdrop-blur border-b border-line dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <button className="lg:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link href="/" className="font-display italic text-2xl tracking-tight shrink-0">
            BUYSMART
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="eyebrow hover:text-forest dark:hover:text-brass transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-xs relative">
            <Search size={15} className="absolute left-0 text-ink-soft" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands..."
              className="w-full bg-transparent border-b border-line dark:border-white/20 pl-6 py-1.5 text-sm focus:border-forest dark:focus:border-brass outline-none transition-colors"
            />
          </form>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => dispatch(toggleDarkMode())}
              aria-label="Toggle dark mode"
              className="hidden sm:block"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link href="/wishlist" aria-label="Wishlist" className="hidden sm:block">
              <Heart size={18} />
            </Link>
            <div className="relative group">
              <Link href={user ? '/profile' : '/login'} aria-label="Account">
                <User size={18} />
              </Link>
              {user && (
                <div className="absolute right-0 top-full pt-3 hidden group-hover:block">
                  <div className="bg-paper dark:bg-dark-surface border border-line dark:border-white/10 shadow-lg w-44 py-2 text-sm">
                    <p className="px-4 py-1.5 text-ink-soft dark:text-dark-text/60 truncate">{user.name}</p>
                    <Link href="/profile" className="block px-4 py-1.5 hover:bg-line/40 dark:hover:bg-white/5">
                      Profile
                    </Link>
                    <Link href="/orders" className="block px-4 py-1.5 hover:bg-line/40 dark:hover:bg-white/5">
                      Orders
                    </Link>
                    {user.role === 'admin' && (
                      <Link href="/admin" className="block px-4 py-1.5 hover:bg-line/40 dark:hover:bg-white/5">
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => dispatch(logout())}
                      className="w-full text-left px-4 py-1.5 hover:bg-line/40 dark:hover:bg-white/5 text-brick"
                    >
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
            <Link href="/cart" aria-label="Cart" className="relative">
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-forest text-paper text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav className="lg:hidden flex flex-col border-t border-line dark:border-white/10 px-4 py-3 gap-3">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="eyebrow py-1" onClick={() => setMenuOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
