import { booksAPI } from '@/lib/api';
import { Book, Genre } from '@/types';
import BookCatalog from '@/components/books/BookCatalog';

async function getData(searchParams: Record<string, string>) {
  try {
    const [booksRes, genresRes] = await Promise.all([
      booksAPI.list(searchParams),
      booksAPI.genres(),
    ]);
    return {
      books: booksRes.data.books as Book[],
      total: booksRes.data.total as number,
      totalPages: booksRes.data.totalPages as number,
      genres: genresRes.data as Genre[],
    };
  } catch {
    return { books: [], total: 0, totalPages: 0, genres: [] };
  }
}

export default async function BooksPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams;
  const { books, total, totalPages, genres } = await getData(params);

  return (
    <BookCatalog
      initialBooks={books}
      initialTotal={total}
      initialTotalPages={totalPages}
      genres={genres}
      initialParams={params}
    />
  );
}
