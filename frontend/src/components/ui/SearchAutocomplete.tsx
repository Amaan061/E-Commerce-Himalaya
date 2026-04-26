'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Search, Loader2 } from 'lucide-react';
import { booksAPI } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { Book } from '@/types';

interface Props {
  variant?: 'hero' | 'navbar';
  onNavigate?: () => void;
}

export default function SearchAutocomplete({ variant = 'navbar', onNavigate }: Props) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const isHero = variant === 'hero';

  // Debounced fetch
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await booksAPI.suggest(query.trim());
        setSuggestions(res.data);
        setOpen(res.data.length > 0);
      } catch {
        setSuggestions([]);
        setOpen(false);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    onNavigate?.();
  }, [onNavigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/books?search=${encodeURIComponent(query.trim())}`);
    close();
  };

  const handleSelect = (id: string) => {
    router.push(`/books/${id}`);
    close();
  };

  return (
    <div ref={containerRef} className={`relative ${isHero ? 'w-full max-w-lg mx-auto' : 'flex-1 max-w-xl'}`}>
      <form onSubmit={handleSubmit}>
        <div className={`flex w-full overflow-hidden ${
          isHero
            ? 'bg-white rounded-xl shadow-xl'
            : 'border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-brand'
        }`}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => suggestions.length > 0 && setOpen(true)}
            onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
            placeholder="Search by title, author or genre..."
            className={`flex-1 outline-none bg-transparent ${isHero ? 'px-5 py-3.5 text-gray-900 text-sm' : 'px-4 py-2 text-sm'}`}
          />
          <button
            type="submit"
            className={`shrink-0 flex items-center gap-2 transition-colors ${
              isHero
                ? 'px-5 bg-accent hover:bg-amber-500 text-white font-medium text-sm'
                : 'px-4 bg-brand hover:bg-brand-dark text-white'
            }`}
          >
            {loading
              ? <Loader2 className="h-4 w-4 animate-spin" />
              : <Search className="h-4 w-4" />
            }
            {isHero && <span className="hidden sm:inline">Search</span>}
          </button>
        </div>
      </form>

      {/* Suggestions dropdown */}
      {open && suggestions.length > 0 && (
        <div className={`absolute top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50 ${
          isHero ? 'left-0 right-0' : 'left-0 right-0'
        }`}>
          {suggestions.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => handleSelect(book.id)}
              className="flex items-center gap-3 w-full px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 text-left"
            >
              {book.cover_image && (
                <div className="relative w-7 h-10 shrink-0 rounded overflow-hidden bg-gray-100">
                  <Image
                    src={book.cover_image}
                    alt={book.title}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{book.title}</p>
                <p className="text-xs text-gray-500 truncate">{book.author}</p>
              </div>
              <span className="text-sm font-bold text-brand shrink-0">{formatPrice(book.price)}</span>
            </button>
          ))}
          <Link
            href={`/books?search=${encodeURIComponent(query)}`}
            onClick={close}
            className="flex items-center gap-2 w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 text-sm text-brand font-medium transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            See all results for &ldquo;{query}&rdquo;
          </Link>
        </div>
      )}
    </div>
  );
}
