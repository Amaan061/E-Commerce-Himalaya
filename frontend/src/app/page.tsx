import Link from 'next/link';
import { ArrowRight, Star, Truck, Shield, RotateCcw, Headphones } from 'lucide-react';
import { booksAPI } from '@/lib/api';
import BookCard from '@/components/books/BookCard';
import HeroSearch from '@/components/books/HeroSearch';
import PersonalizedRecs from '@/components/books/PersonalizedRecs';
import { Book, Genre } from '@/types';

async function getData() {
  try {
    const [featuredRes, genresRes] = await Promise.all([
      booksAPI.featured(),
      booksAPI.genres(),
    ]);
    return { featured: featuredRes.data as Book[], genres: genresRes.data as Genre[] };
  } catch {
    return { featured: [], genres: [] };
  }
}

const features = [
  { icon: Truck, title: 'Free Delivery', desc: 'On orders above ₹500' },
  { icon: Shield, title: 'Secure Payment', desc: 'Razorpay protected' },
  { icon: RotateCcw, title: 'Easy Returns', desc: '7-day hassle-free returns' },
  { icon: Headphones, title: '24/7 Support', desc: "We're always here" },
];

const genreIcons: Record<string, string> = {
  'fiction': '📖', 'non-fiction': '📚', 'science-fiction': '🚀',
  'fantasy': '🧙', 'mystery-thriller': '🔍', 'romance': '❤️',
  'biography': '👤', 'history': '🏛️', 'self-help': '💡',
  'business-finance': '💼', 'children': '🧸', 'science-technology': '🔬',
};

export default async function HomePage() {
  const { featured, genres } = await getData();

  return (
    <div>
      {/* Hero */}
      <section className="bg-linear-to-br from-brand via-[#1e4976] to-[#0f2a44] text-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-accent font-medium mb-3 text-xs sm:text-sm uppercase tracking-widest">Himalaya Book Store</p>
          <h1 className="text-2xl sm:text-4xl md:text-6xl font-bold leading-tight mb-4">
            Discover Your Next<br />
            <span className="text-accent">Favourite Book</span>
          </h1>
          <p className="text-blue-200 text-sm sm:text-lg max-w-xl mx-auto mb-8">
            Thousands of titles at unbeatable prices. Delivered across India in 3–5 days.
          </p>
          <HeroSearch />
          <div className="flex flex-wrap justify-center gap-4 mt-6 text-xs text-blue-300">
            <span>✓ 10,000+ Books</span>
            <span>✓ Free Shipping on ₹500+</span>
            <span>✓ 7-Day Returns</span>
            <span>✓ Secure Payment</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-2 sm:gap-3">
                <div className="p-2 sm:p-2.5 bg-blue-50 rounded-xl shrink-0">
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-brand" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-xs sm:text-sm text-gray-900 leading-snug">{title}</p>
                  <p className="text-[11px] sm:text-xs text-gray-500 leading-snug">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Books */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Featured Books</h2>
              <p className="text-gray-500 text-sm">Our top picks for you</p>
            </div>
            <Link href="/books?featured=true" className="flex items-center gap-1 text-brand text-sm font-medium hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {featured.slice(0, 6).map((book, i) => (
              <BookCard key={book.id} book={book} priority={i < 2} />
            ))}
          </div>
        </section>
      )}

      {/* Personalized Recommendations (client-rendered, only shown when logged in) */}
      <PersonalizedRecs />

      {/* Browse by Genre */}
      {genres.length > 0 && (
        <section className="bg-gray-50 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Browse by Genre</h2>
            <p className="text-gray-500 text-sm mb-6">Find exactly what you are looking for</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
              {genres.slice(0, 12).map((g) => (
                <Link
                  key={g.id}
                  href={`/books?genre=${g.slug}`}
                  className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-gray-100 hover:border-brand hover:shadow-sm transition-all text-center"
                >
                  <span className="text-2xl">{genreIcons[g.slug] || '📕'}</span>
                  <span className="text-xs font-medium text-gray-700 leading-snug">{g.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bestsellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Bestsellers</h2>
            <p className="text-gray-500 text-sm">Most loved by our readers</p>
          </div>
          <Link href="/books?sort=bestsellers" className="flex items-center gap-1 text-brand text-sm font-medium hover:underline">
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {featured.slice(0, 6).map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="bg-linear-to-r from-brand to-[#0f2a44] rounded-2xl p-5 sm:p-8 md:p-12 text-white text-center">
          <div className="flex justify-center mb-3">
            <Star className="h-8 w-8 text-accent fill-accent" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold mb-2">
            Use code <span className="text-accent">HIMALAYA10</span>
          </h2>
          <p className="text-blue-200 mb-6">Get 10% off your first order above ₹500</p>
          <Link
            href="/books"
            className="inline-flex items-center gap-2 bg-accent hover:bg-amber-500 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
          >
            Shop Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
