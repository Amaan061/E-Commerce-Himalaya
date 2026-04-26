import type { Metadata } from 'next';
import { booksAPI } from '@/lib/api';
import { Book, PaginatedReviews } from '@/types';
import BookDetail from '@/components/books/BookDetail';
import { notFound } from 'next/navigation';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const res = await booksAPI.get(id);
    const book = res.data as Book;
    return {
      title: `${book.title} by ${book.author} — Himalaya Book Store`,
      description: book.description?.slice(0, 155) || `Buy ${book.title} by ${book.author} at Himalaya Book Store.`,
      openGraph: {
        title: book.title,
        description: book.description?.slice(0, 155),
        images: book.cover_image ? [book.cover_image] : [],
      },
    };
  } catch {
    return { title: 'Book Not Found — Himalaya Book Store' };
  }
}

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const [bookRes, reviewsRes] = await Promise.all([
      booksAPI.get(id),
      booksAPI.reviews(id, { page: 1, limit: 5 }),
    ]);

    const paginatedData = reviewsRes.data as PaginatedReviews;

    return (
      <BookDetail
        book={bookRes.data as Book}
        initialReviews={paginatedData.reviews}
        initialTotal={paginatedData.total}
        initialTotalPages={paginatedData.totalPages}
      />
    );
  } catch {
    notFound();
  }
}
