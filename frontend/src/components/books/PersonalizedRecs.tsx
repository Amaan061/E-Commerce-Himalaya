'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { usersAPI } from '@/lib/api';
import { Book } from '@/types';
import BookCard from './BookCard';

export default function PersonalizedRecs() {
  const { user } = useAuthStore();
  const [books, setBooks] = useState<Book[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    usersAPI.recommendations()
      .then((res) => setBooks(res.data))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [user]);

  if (!user || (loaded && books.length === 0)) return null;
  if (!loaded) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-accent" />
            <h2 className="text-2xl font-bold text-gray-900">Recommended for You</h2>
          </div>
          <p className="text-gray-500 text-sm">Based on your reading history</p>
        </div>
        <Link href="/books" className="flex items-center gap-1 text-brand text-sm font-medium hover:underline">
          Browse all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </section>
  );
}
