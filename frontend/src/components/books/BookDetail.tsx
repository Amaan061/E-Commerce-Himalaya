'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart, Star, ChevronRight, Package, BookOpen, Globe, Hash, ChevronLeft, ThumbsUp } from 'lucide-react';
import { Book, Review } from '@/types';
import { formatPrice, formatDate, discount } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { usersAPI, booksAPI } from '@/lib/api';
import BookCard from './BookCard';
import toast from 'react-hot-toast';

interface Props {
  book: Book;
  initialReviews: Review[];
  initialTotal: number;
  initialTotalPages: number;
}

export default function BookDetail({ book, initialReviews, initialTotal, initialTotalPages }: Props) {
  const [qty, setQty] = useState(1);
  const [alsoBought, setAlsoBought] = useState<Book[]>([]);
  const [reviews, setReviews] = useState(initialReviews);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, body: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const { user } = useAuthStore();

  useEffect(() => {
    booksAPI.alsoBought(book.id).then((res) => setAlsoBought(res.data)).catch(() => {});
  }, [book.id]);

  const loadPage = async (page: number) => {
    if (page < 1 || page > totalPages) return;
    setLoadingReviews(true);
    try {
      const res = await booksAPI.reviews(book.id, { page, limit: 5 });
      setReviews(res.data.reviews);
      setCurrentPage(page);
      setTotalPages(res.data.totalPages);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoadingReviews(false);
    }
  };

  const disc = discount(book.price, book.mrp || 0);

  const handleAddToCart = () => {
    addItem(book, qty);
    toast.success(`${qty} book(s) added to cart!`);
  };

  const handleWishlist = async () => {
    if (!user) { toast.error('Please sign in'); return; }
    await usersAPI.addToWishlist(book.id);
    toast.success('Saved to wishlist');
  };

  const handleLikeReview = async (reviewId: string) => {
    if (!user) { toast.error('Please sign in to like a review'); return; }
    // Optimistic update
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, user_liked: !r.user_liked, likes_count: r.user_liked ? r.likes_count - 1 : r.likes_count + 1 }
          : r
      )
    );
    try {
      await booksAPI.likeReview(book.id, reviewId);
    } catch {
      // Revert on failure
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, user_liked: !r.user_liked, likes_count: r.user_liked ? r.likes_count - 1 : r.likes_count + 1 }
            : r
        )
      );
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please sign in to review'); return; }
    setSubmittingReview(true);
    try {
      await booksAPI.addReview(book.id, newReview);
      await loadPage(1);
      setNewReview({ rating: 5, body: '' });
      toast.success('Review submitted!');
    } catch {
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-brand">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/books" className="hover:text-brand">Books</Link>
        {book.genre && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/books?genre=${book.genre_slug}`} className="hover:text-brand">{book.genre}</Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-gray-700 font-medium truncate max-w-50">{book.title}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
        {/* Book image */}
        <div className="md:col-span-1">
          <div className="relative aspect-3/4 rounded-xl overflow-hidden bg-gray-100 shadow-lg max-w-xs mx-auto">
            <Image
              src={book.cover_image || '/placeholder-book.svg'}
              alt={book.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
              priority
            />
            {disc > 0 && (
              <span className="absolute top-3 left-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
                {disc}% OFF
              </span>
            )}
          </div>
          {/* Stock badge */}
          <div className="flex justify-center mt-3">
            {book.stock > 0 ? (
              <span className="flex items-center gap-1.5 text-green-700 bg-green-50 border border-green-200 text-sm px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                In Stock ({book.stock} left)
              </span>
            ) : (
              <span className="text-red-600 bg-red-50 border border-red-200 text-sm px-3 py-1 rounded-full">Out of Stock</span>
            )}
          </div>
        </div>

        {/* Book info */}
        <div className="md:col-span-2">
          {book.genre && (
            <Link href={`/books?genre=${book.genre_slug}`} className="text-sm text-blue-600 font-medium hover:underline">
              {book.genre}
            </Link>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1 leading-snug">{book.title}</h1>
          <p className="text-gray-600 mt-1">by <span className="font-medium text-gray-800">{book.author}</span></p>

          {/* Rating */}
          <div className="flex items-center gap-2 mt-2">
            <div className="flex">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} className={`h-4 w-4 ${s <= Math.round(Number(book.avg_rating) || 0) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
              ))}
            </div>
            <span className="text-sm text-gray-600">{Number(book.avg_rating || 0).toFixed(1)} ({book.review_count || 0} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl font-bold text-brand">{formatPrice(book.price)}</span>
            {book.mrp && book.mrp > book.price && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatPrice(book.mrp)}</span>
                <span className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                  Save {disc}%
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">Incl. all taxes. Free shipping on orders ₹500+</p>

          {/* Quantity + Add to Cart */}
          {book.stock > 0 && (
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 text-gray-600 hover:bg-gray-100 text-lg leading-none">−</button>
                <span className="px-4 py-2 text-sm font-medium border-x border-gray-300">{qty}</span>
                <button onClick={() => setQty(Math.min(book.stock, qty + 1))} className="px-3 py-2 text-gray-600 hover:bg-gray-100 text-lg leading-none">+</button>
              </div>
              <button
                onClick={handleAddToCart}
                className="flex items-center gap-2 bg-brand hover:bg-brand-dark text-white px-6 py-2.5 rounded-xl font-medium transition-colors"
              >
                <ShoppingCart className="h-4 w-4" /> Add to Cart
              </button>
              <button
                onClick={handleWishlist}
                className="p-2.5 border border-gray-300 rounded-xl hover:border-red-400 hover:text-red-500 transition-colors"
              >
                <Heart className="h-5 w-5" />
              </button>
            </div>
          )}

          <Link
            href="/checkout"
            onClick={() => { if (book.stock > 0) addItem(book, qty); }}
            className="inline-flex items-center gap-2 mt-3 bg-accent hover:bg-amber-500 text-white px-8 py-2.5 rounded-xl font-medium transition-colors"
          >
            Buy Now
          </Link>

          {/* Book details */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { icon: BookOpen, label: 'Pages', value: book.pages ? `${book.pages} pages` : '—' },
              { icon: Globe, label: 'Language', value: book.language || 'English' },
              { icon: Package, label: 'Publisher', value: book.publisher || '—' },
              { icon: Hash, label: 'ISBN', value: book.isbn || '—' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-2 bg-gray-50 rounded-lg p-3">
                <Icon className="h-4 w-4 text-brand mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-sm font-medium text-gray-800">{value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Description */}
          {book.description && (
            <div className="mt-6">
              <h3 className="font-semibold text-gray-900 mb-2">About this book</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{book.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Customers Also Bought */}
      {alsoBought.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-5">Customers Also Bought</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {alsoBought.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="mt-12">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Rating summary */}
          <div className="bg-white rounded-xl border border-gray-100 p-6 text-center h-fit">
            <p className="text-5xl font-bold text-brand">{Number(book.avg_rating || 0).toFixed(1)}</p>
            <div className="flex justify-center my-2">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} className={`h-5 w-5 ${s <= Math.round(Number(book.avg_rating) || 0) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
              ))}
            </div>
            <p className="text-sm text-gray-500">Based on {book.review_count || 0} reviews</p>
          </div>

          {/* Review list + form */}
          <div className="lg:col-span-2 space-y-4">
            {loadingReviews && (
              <div className="text-center py-4 text-gray-500 text-sm">Loading reviews...</div>
            )}
            {!loadingReviews && reviews.length === 0 && (
              <div className="bg-white rounded-xl border border-gray-100 p-6 text-center text-gray-500">
                <p>No reviews yet. Be the first to review!</p>
              </div>
            )}
            {reviews.map((r) => (
              <div key={r.id} className="bg-white rounded-xl border border-gray-100 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{r.user_name}</p>
                    <div className="flex mt-0.5">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} className={`h-3.5 w-3.5 ${s <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">{formatDate(r.created_at)}</span>
                </div>
                {r.body && <p className="text-sm text-gray-600 mt-2 leading-relaxed">{r.body}</p>}
                {/* Like button */}
                <div className="mt-3 pt-2.5 border-t border-gray-50 flex items-center">
                  <button
                    onClick={() => handleLikeReview(r.id)}
                    className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-all active:scale-95 ${
                      r.user_liked
                        ? 'bg-brand/10 text-brand'
                        : 'text-gray-400 hover:text-brand hover:bg-gray-50'
                    }`}
                  >
                    <ThumbsUp className={`h-3.5 w-3.5 ${r.user_liked ? 'fill-brand' : ''}`} />
                    <span>Helpful{r.likes_count > 0 ? ` · ${r.likes_count}` : ''}</span>
                  </button>
                </div>
              </div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => loadPage(currentPage - 1)}
                  disabled={currentPage === 1 || loadingReviews}
                  className="p-2 border border-gray-300 rounded-lg hover:border-brand hover:text-brand disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => loadPage(page)}
                    disabled={loadingReviews}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                      currentPage === page
                        ? 'bg-brand text-white'
                        : 'border border-gray-300 hover:border-brand hover:text-brand'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => loadPage(currentPage + 1)}
                  disabled={currentPage === totalPages || loadingReviews}
                  className="p-2 border border-gray-300 rounded-lg hover:border-brand hover:text-brand disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Add review form */}
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Write a Review</h4>
              {!user ? (
                <p className="text-sm text-gray-500">
                  <Link href="/auth/login" className="text-brand underline">Sign in</Link> to write a review.
                </p>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Your Rating</label>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map((s) => (
                        <button key={s} type="button" onClick={() => setNewReview({ ...newReview, rating: s })}>
                          <Star className={`h-6 w-6 ${s <= newReview.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} hover:text-amber-400`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={newReview.body}
                    onChange={(e) => setNewReview({ ...newReview, body: e.target.value })}
                    placeholder="Share your thoughts about this book..."
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand resize-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="bg-brand hover:bg-brand-dark disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    {submittingReview ? 'Submitting…' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Related books */}
      {book.related && book.related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-5">You May Also Like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {book.related.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
