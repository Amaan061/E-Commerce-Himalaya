'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { paymentAPI } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, removeItem, updateQuantity, total, itemCount } = useCartStore();
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const subtotal = total();
  const shipping = subtotal - discount >= 500 ? 0 : 50;
  const finalTotal = subtotal - discount + shipping;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);
    try {
      const res = await paymentAPI.validateCoupon(couponCode.trim(), subtotal);
      setDiscount(res.data.discount);
      setAppliedCoupon(couponCode.trim());
      toast.success(`Coupon applied! You saved ${formatPrice(res.data.discount)}`);
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Invalid coupon';
      toast.error(msg || 'Invalid coupon');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setDiscount(0);
    setAppliedCoupon('');
    setCouponCode('');
  };

  if (itemCount() === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900">Your cart is empty</h2>
        <p className="text-gray-500 mt-1 mb-6">Add some books to get started</p>
        <Link href="/books" className="inline-flex items-center gap-2 bg-brand text-white px-6 py-3 rounded-xl font-medium hover:bg-brand-dark transition-colors">
          Browse Books <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart ({itemCount()} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(({ book, quantity }) => (
            <div key={book.id} className="flex gap-4 bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <Link href={`/books/${book.id}`} className="relative w-16 h-22 shrink-0">
                <Image src={book.cover_image || '/placeholder-book.svg'} alt={book.title} width={64} height={88} className="rounded-lg object-cover h-22" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/books/${book.id}`} className="font-semibold text-gray-900 hover:text-brand line-clamp-2 leading-snug text-sm">
                  {book.title}
                </Link>
                <p className="text-xs text-gray-500 mt-0.5">{book.author}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button onClick={() => updateQuantity(book.id, quantity - 1)} className="px-3 py-2 hover:bg-gray-100 text-gray-600 active:bg-gray-200">
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 py-2 text-sm font-medium border-x border-gray-200 min-w-10 text-center">{quantity}</span>
                    <button onClick={() => updateQuantity(book.id, Math.min(book.stock, quantity + 1))} className="px-3 py-2 hover:bg-gray-100 text-gray-600 active:bg-gray-200">
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="font-bold text-brand text-sm sm:text-base">{formatPrice(parseFloat(String(book.price)) * quantity)}</span>
                    <button onClick={() => removeItem(book.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors active:scale-95">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Tag className="h-4 w-4 text-accent" /> Apply Coupon
            </h3>
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <div>
                  <span className="text-xs font-bold text-green-700">{appliedCoupon}</span>
                  <p className="text-xs text-green-600">Saved {formatPrice(discount)}</p>
                </div>
                <button onClick={removeCoupon} className="text-xs text-red-500 hover:underline">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand uppercase"
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={validatingCoupon || !couponCode}
                  className="bg-brand hover:bg-brand-dark disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>
            )}
            <p className="text-xs text-gray-400 mt-2">Try: HIMALAYA10, WELCOME50, BOOKS20</p>
          </div>

          {/* Summary */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({itemCount()} items)</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Coupon Discount</span>
                  <span>−{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600">FREE</span> : formatPrice(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-gray-400">Add {formatPrice(500 - (subtotal - discount))} more for free shipping</p>
              )}
              <div className="border-t border-gray-100 pt-2 mt-2 flex justify-between font-bold text-gray-900 text-base">
                <span>Total</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="flex items-center justify-center gap-2 w-full mt-4 bg-brand hover:bg-brand-dark text-white py-3 rounded-xl font-medium transition-colors"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/books" className="block text-center text-sm text-brand hover:underline mt-3">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
