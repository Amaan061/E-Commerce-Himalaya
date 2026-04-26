'use client';
import { useState, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { LayoutGrid, List, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import BookCard from './BookCard';
import { Book, Genre } from '@/types';
import { booksAPI } from '@/lib/api';

interface Props {
  initialBooks: Book[];
  initialTotal: number;
  initialTotalPages: number;
  genres: Genre[];
  initialParams: Record<string, string>;
}

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'bestsellers', label: 'Best Sellers' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'title_asc', label: 'A-Z' },
];

export default function BookCatalog({ initialBooks, initialTotal, initialTotalPages, genres, initialParams }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const [books, setBooks] = useState(initialBooks);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: initialParams.search || '',
    genre: initialParams.genre || '',
    minPrice: initialParams.minPrice || '',
    maxPrice: initialParams.maxPrice || '',
    sort: initialParams.sort || 'newest',
    page: parseInt(initialParams.page || '1'),
    available: initialParams.available || '',
  });

  const applyFilters = useCallback(async (newFilters: typeof filters) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      Object.entries(newFilters).forEach(([k, v]) => { if (v) params[k] = String(v); });
      const res = await booksAPI.list(params);
      setBooks(res.data.books);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);

      // Sync URL
      const searchParams = new URLSearchParams(params);
      router.replace(`${pathname}?${searchParams.toString()}`, { scroll: false });
    } catch {
      // keep previous results
    } finally {
      setLoading(false);
    }
  }, [pathname, router]);

  const updateFilter = (key: string, value: string) => {
    const updated = { ...filters, [key]: value, page: 1 };
    setFilters(updated);
    applyFilters(updated);
  };

  const clearFilters = () => {
    const reset = { search: '', genre: '', minPrice: '', maxPrice: '', sort: 'newest', page: 1, available: '' };
    setFilters(reset);
    applyFilters(reset);
  };

  const goToPage = (page: number) => {
    const updated = { ...filters, page };
    setFilters(updated);
    applyFilters(updated);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilters = filters.search || filters.genre || filters.minPrice || filters.maxPrice || filters.available;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Books</h1>
          <p className="text-sm text-gray-500">{total.toLocaleString()} books found</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Sort */}
          <div className="relative">
            <select
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand bg-white"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>
          {/* View toggle */}
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button onClick={() => setView('grid')} className={`p-2 ${view === 'grid' ? 'bg-brand text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button onClick={() => setView('list')} className={`p-2 ${view === 'list' ? 'bg-brand text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
              <List className="h-4 w-4" />
            </button>
          </div>
          {/* Filter toggle mobile */}
          <button onClick={() => setFiltersOpen(!filtersOpen)} className="flex items-center gap-1.5 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block w-64 shrink-0`}>
          <div className="bg-white rounded-xl border border-gray-100 p-4 sticky top-24 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Filters</h3>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-xs text-red-500 hover:underline flex items-center gap-0.5">
                  <X className="h-3 w-3" /> Clear all
                </button>
              )}
            </div>

            {/* Search */}
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5 block">Search</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Title, author..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>

            {/* Genre */}
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5 block">Genre</label>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="genre" value="" checked={!filters.genre} onChange={() => updateFilter('genre', '')} className="accent-brand" />
                  <span className="text-sm text-gray-700">All Genres</span>
                </label>
                {genres.map((g) => (
                  <label key={g.id} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="genre" value={g.slug} checked={filters.genre === g.slug} onChange={() => updateFilter('genre', g.slug)} className="accent-brand" />
                    <span className="text-sm text-gray-700">{g.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price range */}
            <div>
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5 block">Price Range (₹)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                  placeholder="Min"
                  min="0"
                  className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  placeholder="Max"
                  min="0"
                  className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
                />
              </div>
              <div className="flex gap-1 mt-2 flex-wrap">
                {[['0', '200'], ['200', '500'], ['500', '1000'], ['1000', '5000']].map(([mn, mx]) => (
                  <button
                    key={`${mn}-${mx}`}
                    onClick={() => { updateFilter('minPrice', mn); setTimeout(() => updateFilter('maxPrice', mx), 0); }}
                    className="text-xs border border-gray-200 rounded px-2 py-0.5 hover:border-brand hover:text-brand"
                  >
                    ₹{mn}–{mx}
                  </button>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.available === 'true'}
                  onChange={(e) => updateFilter('available', e.target.checked ? 'true' : '')}
                  className="accent-brand"
                />
                <span className="text-sm text-gray-700">In Stock Only</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Books Grid/List */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className={view === 'grid'
              ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4'
              : 'space-y-3'
            }>
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className={`bg-gray-100 rounded-xl animate-pulse ${view === 'grid' ? 'aspect-3/5' : 'h-32'}`} />
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-4xl mb-3">📚</p>
              <p className="text-gray-700 font-medium">No books found</p>
              <p className="text-gray-500 text-sm mt-1">Try adjusting your filters</p>
              <button onClick={clearFilters} className="mt-4 text-sm text-brand underline">Clear all filters</button>
            </div>
          ) : (
            <>
              <div className={view === 'grid'
                ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4'
                : 'space-y-3'
              }>
                {books.map((book, i) => (
                  <BookCard key={book.id} book={book} view={view} priority={i < 2} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-1 mt-8">
                  <button
                    onClick={() => goToPage(filters.page - 1)}
                    disabled={filters.page <= 1}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
                  >
                    ‹ Prev
                  </button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    const pg = i + Math.max(1, filters.page - 3);
                    if (pg > totalPages) return null;
                    return (
                      <button
                        key={pg}
                        onClick={() => goToPage(pg)}
                        className={`px-3 py-1.5 border rounded-lg text-sm ${pg === filters.page ? 'bg-brand text-white border-brand' : 'border-gray-300 hover:bg-gray-50'}`}
                      >
                        {pg}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => goToPage(filters.page + 1)}
                    disabled={filters.page >= totalPages}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
                  >
                    Next ›
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
