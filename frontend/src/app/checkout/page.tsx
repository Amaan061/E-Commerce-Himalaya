'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { ordersAPI, paymentAPI } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface AddressForm {
  name: string; phone: string; line1: string; line2: string;
  city: string; state: string; pincode: string; country: string;
}

function CheckIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function Spinner({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

const STEPS = ['Shipping', 'Review & Pay'];

const FIELD_CONFIG = [
  { label: 'Full Name',                   key: 'name',    type: 'text', autoComplete: 'name',           required: true,  colSpan: 1 },
  { label: 'Phone',                       key: 'phone',   type: 'tel',  autoComplete: 'tel',            required: true,  colSpan: 1 },
  { label: 'Address Line 1',              key: 'line1',   type: 'text', autoComplete: 'address-line1',  required: true,  colSpan: 2 },
  { label: 'Address Line 2 (Optional)',   key: 'line2',   type: 'text', autoComplete: 'address-line2',  required: false, colSpan: 2 },
  { label: 'PIN Code',                    key: 'pincode', type: 'text', autoComplete: 'postal-code',    required: true,  colSpan: 1 },
  { label: 'City',                        key: 'city',    type: 'text', autoComplete: 'address-level2', required: true,  colSpan: 1 },
  { label: 'State',                       key: 'state',   type: 'text', autoComplete: 'address-level1', required: true,  colSpan: 1 },
  { label: 'Country',                     key: 'country', type: 'text', autoComplete: 'country-name',   required: true,  colSpan: 1 },
] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const [step, setStep] = useState(0);
  const [addr, setAddr] = useState<AddressForm>({
    name: user?.name || '', phone: user?.phone || '',
    line1: '', line2: '', city: '', state: '', pincode: '', country: 'India',
  });
  const [touched, setTouched] = useState<Partial<Record<keyof AddressForm, boolean>>>({});
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [placing, setPlacing] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);

  const subtotal = total();
  const shipping = subtotal - discount >= 500 ? 0 : 50;
  const freeShippingLeft = Math.max(0, 500 - (subtotal - discount));
  const freeShippingPct = Math.min(100, ((subtotal - discount) / 500) * 100);
  const finalTotal = subtotal - discount + shipping;

  // Auto-populate city + state from 6-digit PIN
  useEffect(() => {
    if (!/^\d{6}$/.test(addr.pincode)) return;
    setPinLoading(true);
    fetch(`https://api.postalpincode.in/pincode/${addr.pincode}`)
      .then((r) => r.json())
      .then((data) => {
        if (data[0]?.Status === 'Success') {
          const po = data[0].PostOffice[0];
          setAddr((prev) => ({ ...prev, city: po.District, state: po.State }));
        }
      })
      .catch(() => {})
      .finally(() => setPinLoading(false));
  }, [addr.pincode]);

  const handleApplyCoupon = async () => {
    if (!coupon) return;
    setCouponLoading(true);
    try {
      const res = await paymentAPI.validateCoupon(coupon, subtotal);
      setDiscount(res.data.discount);
      setAppliedCoupon(coupon);
      toast.success(`Coupon applied — saved ${formatPrice(res.data.discount)}!`);
    } catch {
      toast.error('Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) { toast.error('Please sign in to place order'); router.push('/auth/login'); return; }
    setPlacing(true);
    try {
      const orderRes = await ordersAPI.create({
        items: items.map((i) => ({ bookId: i.book.id, quantity: i.quantity })),
        shippingAddress: addr,
        couponCode: appliedCoupon || undefined,
      });
      const { order } = orderRes.data;
      const payRes = await paymentAPI.createOrder({ amount: finalTotal, orderId: order.id });
      const { razorpayOrderId } = payRes.data;
      await paymentAPI.verify({
        razorpayOrderId,
        razorpayPaymentId: `pay_DEMO_${Date.now()}`,
        razorpaySignature: 'dummy_signature',
        orderId: order.id,
      });
      clearCart();
      toast.success('Order placed successfully!');
      router.push(`/order-confirmation/${order.id}`);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(msg || 'Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  const isAddressValid =
    addr.name && addr.phone && addr.line1 && addr.city && addr.state && addr.pincode;

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-600 mb-4">Your cart is empty.</p>
        <Link href="/books" className="text-brand underline">Browse books</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

      {/* ── Progress indicator ── */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-5">Checkout</h1>
        <div className="flex items-center">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center flex-1 last:flex-none">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-all duration-300 ${
                    i < step
                      ? 'bg-green-500 text-white'
                      : i === step
                      ? 'bg-brand text-white ring-4 ring-brand/20'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {i < step ? <CheckIcon /> : <span>{i + 1}</span>}
                </div>
                <span
                  className={`text-sm font-medium hidden sm:block transition-colors duration-300 ${
                    i <= step ? 'text-gray-900' : 'text-gray-400'
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 mx-3 sm:mx-5 h-0.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand rounded-full transition-all duration-500"
                    style={{ width: i < step ? '100%' : '0%' }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">

        {/* ── Left: step content ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Step 0: Shipping address */}
          {step === 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h2 className="font-semibold text-gray-900">Shipping Address</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FIELD_CONFIG.map(({ label, key, type, autoComplete, required, colSpan }) => {
                  const val = addr[key as keyof AddressForm];
                  const isFilled = required ? !!val : false;
                  const hasError = touched[key as keyof AddressForm] && required && !val;
                  const isPin = key === 'pincode';

                  return (
                    <div key={key} className={colSpan === 2 ? 'sm:col-span-2' : ''}>
                      <label className="text-xs font-medium text-gray-500 mb-1.5 block">
                        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
                      </label>
                      <div className="relative">
                        <input
                          type={type}
                          required={required}
                          autoComplete={autoComplete}
                          value={val}
                          maxLength={isPin ? 6 : undefined}
                          inputMode={isPin ? 'numeric' : undefined}
                          onBlur={() => setTouched((t) => ({ ...t, [key]: true }))}
                          onChange={(e) => setAddr({ ...addr, [key]: e.target.value })}
                          className={`w-full border rounded-xl px-3 py-2.5 text-sm transition-all duration-200 focus:outline-none focus:ring-2 pr-9 ${
                            hasError
                              ? 'border-red-300 bg-red-50 focus:ring-red-200 focus:border-red-400'
                              : isFilled
                              ? 'border-green-300 bg-green-50/40 focus:ring-green-200 focus:border-green-400'
                              : 'border-gray-200 bg-white hover:border-gray-300 focus:ring-brand/30 focus:border-brand'
                          }`}
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                          {isPin && pinLoading ? (
                            <span className="text-brand"><Spinner className="w-3.5 h-3.5" /></span>
                          ) : isFilled ? (
                            <span className="text-green-500 transition-all duration-200"><CheckIcon /></span>
                          ) : hasError ? (
                            <span className="text-red-400 text-xs">!</span>
                          ) : null}
                        </div>
                      </div>
                      {hasError && (
                        <p className="text-xs text-red-500 mt-1">{label} is required</p>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!isAddressValid}
                onClick={() => setStep(1)}
                className="mt-6 w-full bg-brand hover:bg-brand/90 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl text-sm transition-all duration-150 active:scale-[0.98] shadow-md shadow-brand/20 flex items-center justify-center gap-2 group"
              >
                Continue to Review
                <svg className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          {/* Step 1: Review & Pay */}
          {step === 1 && (
            <div className="space-y-4">
              {/* Address review card */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                      <CheckIcon className="w-3 h-3 text-white" />
                    </div>
                    <h2 className="font-semibold text-gray-900 text-sm">Delivering to</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="text-brand text-xs font-medium hover:underline transition-opacity active:opacity-60"
                  >
                    Edit
                  </button>
                </div>
                <div className="text-sm text-gray-700 space-y-0.5 pl-7">
                  <p className="font-semibold text-gray-900">
                    {addr.name}
                    <span className="font-normal text-gray-500 ml-1.5">· {addr.phone}</span>
                  </p>
                  <p className="text-gray-600">
                    {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}
                  </p>
                  <p className="text-gray-600">
                    {addr.city}, {addr.state} – {addr.pincode}
                  </p>
                  <p className="text-gray-500 text-xs">{addr.country}</p>
                </div>
              </div>

              {/* Payment */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-3 text-sm">Payment Method</h2>
                <div className="border-2 border-brand rounded-xl p-3.5 flex items-center gap-3 bg-brand/5">
                  <div className="w-9 h-9 bg-brand rounded-lg flex items-center justify-center shrink-0">
                    <span className="text-white text-xs font-bold">R</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Razorpay</p>
                    <p className="text-xs text-gray-500">UPI · Cards · Net Banking · Wallets</p>
                  </div>
                  <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium shrink-0">
                    Demo
                  </span>
                </div>
                <p className="text-xs text-amber-700 mt-2.5 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 leading-relaxed">
                  ⚠️ <strong>Demo mode</strong> — no real charges will be made. Click below to simulate a successful payment.
                </p>
              </div>

              {/* Place order CTA */}
              <button
                type="button"
                disabled={placing}
                onClick={handlePlaceOrder}
                className="w-full bg-accent hover:bg-amber-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl text-base transition-all duration-150 active:scale-[0.98] shadow-lg shadow-amber-200/60 flex items-center justify-center gap-2.5"
              >
                {placing ? (
                  <>
                    <Spinner className="w-5 h-5" />
                    Placing Order…
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Place Order · {formatPrice(finalTotal)}
                  </>
                )}
              </button>

              <p className="text-xs text-center text-gray-400 flex items-center justify-center gap-1.5">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
                </svg>
                Secured by Razorpay · 128-bit SSL
              </p>
            </div>
          )}
        </div>

        {/* ── Right: Order summary (sticky) ── */}
        <div className="order-first lg:order-0">
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm lg:sticky lg:top-6">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 11H4L5 9z" />
              </svg>
              Order Summary
              <span className="ml-auto text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5 font-medium">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </h3>

            {/* Items */}
            <div className="space-y-3 max-h-52 overflow-y-auto mb-3 pr-0.5">
              {items.map(({ book, quantity }) => (
                <div key={book.id} className="flex gap-3 items-start">
                  <div className="relative shrink-0">
                    <Image
                      src={book.cover_image || '/placeholder-book.svg'}
                      alt={book.title}
                      width={44}
                      height={60}
                      className="rounded-lg object-cover shadow-sm"
                      style={{ width: 44, height: 60 }}
                    />
                    <span className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 bg-brand text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                      {quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 line-clamp-2 leading-snug">{book.title}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{formatPrice(parseFloat(String(book.price)))} each</p>
                  </div>
                  <p className="text-xs font-bold text-gray-900 shrink-0 tabular-nums">
                    {formatPrice(parseFloat(String(book.price)) * quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* Free shipping progress */}
            {freeShippingLeft > 0 ? (
              <div className="mb-3 bg-sky-50 border border-sky-100 rounded-xl px-3 py-2.5">
                <p className="text-[11px] text-sky-700 mb-1.5">
                  Add <strong>{formatPrice(freeShippingLeft)}</strong> more for FREE shipping!
                </p>
                <div className="h-1.5 bg-sky-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all duration-500"
                    style={{ width: `${freeShippingPct}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="mb-3 bg-green-50 border border-green-100 rounded-xl px-3 py-2 flex items-center gap-1.5">
                <CheckIcon className="w-3.5 h-3.5 text-green-600" />
                <p className="text-[11px] text-green-700 font-medium">You've unlocked FREE shipping!</p>
              </div>
            )}

            {/* Coupon */}
            <div className="border-t border-gray-100 pt-3 mb-3">
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-3 py-2">
                  <div className="flex items-center gap-1.5 text-green-700 font-semibold text-xs">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    {appliedCoupon} applied
                  </div>
                  <button
                    type="button"
                    onClick={() => { setDiscount(0); setAppliedCoupon(''); setCoupon(''); }}
                    className="text-red-400 hover:text-red-600 text-xs transition-colors active:opacity-60"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleApplyCoupon())}
                    placeholder="Coupon code"
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs uppercase focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand hover:border-gray-300 transition-all"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={couponLoading || !coupon}
                    className="bg-gray-900 hover:bg-gray-700 disabled:opacity-40 text-white px-3 py-2 rounded-xl text-xs font-medium transition-all active:scale-95 flex items-center gap-1 shrink-0"
                  >
                    {couponLoading ? <Spinner className="w-3.5 h-3.5" /> : 'Apply'}
                  </button>
                </div>
              )}
            </div>

            {/* Price breakdown */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600 font-medium">
                  <span>Coupon discount</span>
                  <span className="tabular-nums">−{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                {shipping === 0 ? (
                  <span className="text-green-600 font-medium">FREE</span>
                ) : (
                  <span className="tabular-nums">{formatPrice(shipping)}</span>
                )}
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-gray-900 text-base">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(finalTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
