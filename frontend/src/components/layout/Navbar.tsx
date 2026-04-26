'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Heart, User, Menu, X, BookOpen, ChevronDown, LogOut, Settings, Package } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import SearchAutocomplete from '@/components/ui/SearchAutocomplete';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const itemCount = useCartStore((s) => s.itemCount)();
  const { user, logout } = useAuthStore();

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setUserOpen(false);
    router.push('/');
  };

  const navLinks = [
    { href: '/books', label: 'All Books' },
    { href: '/books?genre=fiction', label: 'Fiction' },
    { href: '/books?genre=non-fiction', label: 'Non-Fiction' },
    { href: '/books?genre=self-help', label: 'Self-Help' },
    { href: '/books?genre=business-finance', label: 'Business' },
  ];

  return (
    <header className={`sticky top-0 z-50 transition-shadow ${scrolled ? 'shadow-md' : 'shadow-sm'} bg-white`}>
      {/* Top bar */}
      <div className="bg-brand text-white text-[11px] py-1.5 text-center px-4 leading-tight">
        <span className="hidden sm:inline">Free shipping on orders above ₹500 · Use code </span>
        <span className="sm:hidden">Use code </span>
        <strong>HIMALAYA10</strong> for 10% off
      </div>

      {/* Main nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <BookOpen className="h-7 w-7 text-brand" />
            <div>
              <p className="font-bold text-brand text-base leading-none">Himalaya</p>
              <p className="text-[10px] text-gray-500 leading-none">BOOK STORE</p>
            </div>
          </Link>

          {/* Desktop search with autocomplete */}
          <div className="hidden md:flex flex-1 max-w-xl">
            <SearchAutocomplete variant="navbar" />
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {/* User dropdown */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => setUserOpen(!userOpen)}
                className="flex items-center gap-1 p-2 rounded-lg hover:bg-gray-100 text-gray-700"
              >
                <User className="h-5 w-5" />
                {mounted && user && (
                  <>
                    <span className="text-sm hidden lg:block max-w-25 truncate">{user.name.split(' ')[0]}</span>
                    <ChevronDown className="h-3 w-3 hidden lg:block" />
                  </>
                )}
              </button>
              {mounted && userOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                      <Link href="/account" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Settings className="h-4 w-4" /> My Account
                      </Link>
                      <Link href="/orders" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Package className="h-4 w-4" /> My Orders
                      </Link>
                      {user.role === 'admin' && (
                        <Link href="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-brand hover:bg-blue-50 font-medium">
                          Admin Dashboard
                        </Link>
                      )}
                      <button onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link href="/auth/login" onClick={() => setUserOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Sign In</Link>
                      <Link href="/auth/register" onClick={() => setUserOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Create Account</Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist */}
            {mounted && user && (
              <Link href="/account?tab=wishlist" className="p-2 rounded-lg hover:bg-gray-100 text-gray-700 hidden sm:flex">
                <Heart className="h-5 w-5" />
              </Link>
            )}

            {/* Cart */}
            <Link href="/cart" className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-700 flex items-center">
              <ShoppingCart className="h-5 w-5" />
              {mounted && itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-accent text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>

            {/* Mobile menu toggle */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-700 md:hidden">
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Category nav */}
        <nav className="hidden md:flex items-center gap-1 pb-2 text-sm overflow-x-auto">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="px-3 py-1 rounded-full text-gray-600 hover:text-brand hover:bg-blue-50 whitespace-nowrap transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-3">
          {/* Mobile search with autocomplete */}
          <SearchAutocomplete variant="navbar" onNavigate={() => setMenuOpen(false)} />

          <div className="space-y-0.5">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block py-3 text-sm text-gray-700 hover:text-brand border-b border-gray-50 last:border-0">{l.label}</Link>
            ))}
          </div>
          <div className="border-t border-gray-100 pt-3 space-y-0.5">
            {mounted && user ? (
              <>
                <p className="text-xs text-gray-500 pb-1">Signed in as <strong>{user.name}</strong></p>
                <Link href="/account" onClick={() => setMenuOpen(false)} className="block py-3 text-sm text-gray-700 border-b border-gray-50">My Account</Link>
                <Link href="/orders" onClick={() => setMenuOpen(false)} className="block py-3 text-sm text-gray-700 border-b border-gray-50">My Orders</Link>
                <button onClick={handleLogout} className="block w-full text-left py-3 text-sm text-red-600">Sign Out</button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setMenuOpen(false)} className="block py-3 text-sm font-medium text-brand border-b border-gray-50">Sign In</Link>
                <Link href="/auth/register" onClick={() => setMenuOpen(false)} className="block py-3 text-sm text-gray-700">Create Account</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
