'use client';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Heart, Star } from 'lucide-react';
import { Book } from '@/types';
import { formatPrice, discount } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { usersAPI } from '@/lib/api';
import toast from 'react-hot-toast';

interface Props {
  book: Book;
  view?: 'grid' | 'list';
  priority?: boolean;
}

export default function BookCard({ book, view = 'grid', priority = false }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const { user } = useAuthStore();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (book.stock === 0) return;
    addItem(book);
    toast.success('Added to cart!');
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please sign in to save books'); return; }
    try {
      await usersAPI.addToWishlist(book.id);
      toast.success('Saved to wishlist');
    } catch {
      toast.error('Already in wishlist');
    }
  };

  const disc = discount(book.price, book.mrp || 0);

  if (view === 'list') {
    return (
      <Link href={`/books/${book.id}`} className="flex gap-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-4">
        <div className="relative w-20 h-28 shrink-0 rounded-lg overflow-hidden bg-gray-100">
          <Image src={book.cover_image || '/placeholder-book.svg'} alt={book.title} fill className="object-cover" sizes="80px" priority={priority} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-blue-600 mb-0.5">{book.genre}</p>
          <h3 className="font-semibold text-gray-900 line-clamp-2 leading-snug">{book.title}</h3>
          <p className="text-sm text-gray-500 mt-0.5">{book.author}</p>
          <div className="flex items-center gap-1 mt-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs text-gray-600">{book.avg_rating ? Number(book.avg_rating).toFixed(1) : '—'} ({book.review_count || 0})</span>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="font-bold text-brand">{formatPrice(book.price)}</span>
            {book.mrp && book.mrp > book.price && (
              <span className="text-xs text-gray-400 line-through">{formatPrice(book.mrp)}</span>
            )}
            {disc > 0 && <span className="text-xs text-green-600 font-medium">{disc}% off</span>}
          </div>
        </div>
        <div className="flex flex-col justify-between items-end">
          <button onClick={handleWishlist} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors">
            <Heart className="h-4 w-4" />
          </button>
          <button onClick={handleAddToCart} disabled={book.stock === 0} className="flex items-center gap-1.5 bg-brand hover:bg-brand-dark disabled:bg-gray-300 text-white text-xs px-3 py-1.5 rounded-lg transition-colors">
            <ShoppingCart className="h-3.5 w-3.5" />
            {book.stock === 0 ? 'Out of Stock' : 'Add'}
          </button>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/books/${book.id}`} className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">
      {/* Cover */}
      <div className="relative aspect-3/4 bg-gray-100 overflow-hidden">
        <Image
          src={book.cover_image || '/placeholder-book.svg'}
          alt={book.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          priority={priority}
        />
        {disc > 0 && (
          <span className="absolute top-2 left-2 bg-green-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            {disc}% OFF
          </span>
        )}
        {book.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-700 text-xs font-medium px-2 py-1 rounded">Out of Stock</span>
          </div>
        )}
        {/* Quick actions */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={handleWishlist} className="p-1.5 bg-white rounded-full shadow text-gray-500 hover:text-red-500 transition-colors">
            <Heart className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        <p className="text-[10px] text-blue-600 font-medium uppercase tracking-wide">{book.genre}</p>
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug mt-0.5">{book.title}</h3>
        <p className="text-xs text-gray-500 mt-0.5">{book.author}</p>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-1">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className={`h-3 w-3 ${s <= Math.round(book.avg_rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
            ))}
          </div>
          <span className="text-[10px] text-gray-500">({book.review_count || 0})</span>
        </div>

        {/* Price & CTA */}
        <div className="mt-auto pt-2">
          <div className="flex items-baseline gap-1.5 mb-2">
            <span className="font-bold text-brand">{formatPrice(book.price)}</span>
            {book.mrp && book.mrp > book.price && (
              <span className="text-xs text-gray-400 line-through">{formatPrice(book.mrp)}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={book.stock === 0}
            className="w-full flex items-center justify-center gap-1.5 bg-brand hover:bg-brand-dark disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs py-2 rounded-lg transition-colors"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {book.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </Link>
  );
}
