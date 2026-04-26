'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronDown, Package, Truck, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { adminAPI } from '@/lib/api';
import { formatPrice, formatDate, orderStatusLabel, orderStatusColor, paymentStatusColor } from '@/lib/utils';
import toast from 'react-hot-toast';

interface AdminOrderDetail {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  subtotal: number;
  discount: number;
  shipping_charge: number;
  total: number;
  coupon_code?: string;
  created_at: string;
  tracking_number?: string;
  shipping_name: string;
  shipping_phone: string;
  shipping_line1: string;
  shipping_line2?: string;
  shipping_city: string;
  shipping_state: string;
  shipping_pincode: string;
  shipping_country: string;
  user_name?: string;
  user_email?: string;
  user_phone?: string;
  items: Array<{
    id: string; book_id: string; title: string; author: string;
    cover_image?: string; price: number; quantity: number; subtotal: number;
  }>;
  history: Array<{ status: string; note?: string; created_at: string }>;
}

const STEPS = [
  { key: 'pending',    label: 'Order Placed', icon: Clock },
  { key: 'processing', label: 'Processing',   icon: Package },
  { key: 'shipped',    label: 'Shipped',      icon: Truck },
  { key: 'delivered',  label: 'Delivered',    icon: CheckCircle2 },
];
const STEP_ORDER = ['pending', 'processing', 'shipped', 'delivered'];

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    adminAPI.orders.get(id)
      .then((res) => {
        setOrder(res.data);
        setNewStatus(res.data.status);
        setTrackingNumber(res.data.tracking_number || '');
      })
      .catch(() => toast.error('Failed to load order'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    if (!order) return;
    setUpdating(true);
    try {
      await adminAPI.orders.updateStatus(order.id, {
        status: newStatus,
        note: note || undefined,
        trackingNumber: trackingNumber || undefined,
      });
      setOrder((prev) => prev ? { ...prev, status: newStatus, tracking_number: trackingNumber || prev.tracking_number } : prev);
      toast.success(`Status updated to ${orderStatusLabel[newStatus]}`);
      setNote('');
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-6 w-48 bg-gray-200 rounded" />
        <div className="h-32 bg-gray-200 rounded-xl" />
        <div className="h-64 bg-gray-200 rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Order not found.</p>
        <Link href="/admin/orders" className="text-brand hover:underline text-sm mt-2 block">Back to orders</Link>
      </div>
    );
  }

  const currentStep = STEP_ORDER.indexOf(order.status);
  const isFinal = ['delivered', 'cancelled', 'refunded'].includes(order.status);

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">{order.order_number}</h1>
          <p className="text-sm text-gray-500">Placed {formatDate(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${orderStatusColor[order.status] || ''}`}>
            {orderStatusLabel[order.status]}
          </span>
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${paymentStatusColor[order.payment_status] || 'bg-gray-100 text-gray-600'}`}>
            {order.payment_status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Order tracker */}
          {!['cancelled', 'refunded'].includes(order.status) && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-semibold text-gray-900 mb-5 text-sm">Order Progress</h2>
              <div className="flex items-start justify-between relative">
                <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200" />
                <div
                  className="absolute top-4 left-0 h-0.5 bg-green-500 transition-all duration-500"
                  style={{ width: `${(Math.max(0, currentStep) / (STEPS.length - 1)) * 100}%` }}
                />
                {STEPS.map((s, i) => {
                  const Icon = s.icon;
                  const done = i <= currentStep;
                  return (
                    <div key={s.key} className="flex flex-col items-center z-10 flex-1">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${done ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300 text-gray-400'}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <p className={`text-xs mt-2 font-medium text-center ${done ? 'text-green-700' : 'text-gray-400'}`}>{s.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {order.status === 'cancelled' && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
              <XCircle className="h-5 w-5 text-red-500 shrink-0" />
              <p className="text-sm text-red-700 font-medium">This order has been cancelled.</p>
            </div>
          )}

          {/* Items */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-4 text-sm">
              Items <span className="text-gray-400 font-normal">({order.items.length})</span>
            </h2>
            <div className="divide-y divide-gray-50">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <Image
                    src={item.cover_image || '/placeholder-book.svg'}
                    alt={item.title}
                    width={40}
                    height={56}
                    className="rounded object-cover h-14 w-10 shrink-0 shadow-sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.author}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatPrice(item.price)} × {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900 shrink-0 tabular-nums">{formatPrice(item.subtotal)}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 mt-3 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span className="tabular-nums">{formatPrice(order.subtotal)}</span></div>
              {Number(order.discount) > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount {order.coupon_code && <span className="text-xs">({order.coupon_code})</span>}</span>
                  <span className="tabular-nums">−{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                <span>{Number(order.shipping_charge) === 0 ? <span className="text-green-600">FREE</span> : <span className="tabular-nums">{formatPrice(order.shipping_charge)}</span>}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-base border-t border-gray-100 pt-1.5">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Status history */}
          {order.history && order.history.filter(h => h.status).length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-semibold text-gray-900 mb-4 text-sm">Status History</h2>
              <div className="space-y-3">
                {order.history.filter(h => h.status).map((h, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-2 h-2 rounded-full bg-brand mt-1.5 shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{orderStatusLabel[h.status] || h.status}</p>
                      {h.note && <p className="text-xs text-gray-500 mt-0.5">{h.note}</p>}
                    </div>
                    <p className="text-xs text-gray-400 shrink-0">{h.created_at ? formatDate(h.created_at) : ''}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Update status */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-4 text-sm">Update Status</h2>
            {isFinal ? (
              <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
                This order is <strong>{orderStatusLabel[order.status]}</strong> and cannot be updated further.
              </p>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">New Status</label>
                  <div className="relative">
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full appearance-none border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand bg-white pr-8"
                    >
                      {['pending','processing','shipped','delivered','cancelled'].map((s) => (
                        <option key={s} value={s}>{orderStatusLabel[s]}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                {newStatus === 'shipped' && (
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1.5 block">Tracking Number</label>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="e.g. DTDC1234567890"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">Note (optional)</label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={2}
                    placeholder="Add a note for this status change..."
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand resize-none"
                  />
                </div>
                <button
                  onClick={handleUpdateStatus}
                  disabled={updating || newStatus === order.status}
                  className="w-full bg-brand hover:bg-brand/90 disabled:opacity-40 text-white font-semibold py-2.5 rounded-xl text-sm transition-all active:scale-[0.98]"
                >
                  {updating ? 'Updating…' : 'Update Status'}
                </button>
              </div>
            )}
          </div>

          {/* Customer info */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3 text-sm">Customer</h2>
            <div className="space-y-1 text-sm">
              <p className="font-medium text-gray-900">{order.user_name || order.shipping_name}</p>
              {order.user_email && <p className="text-gray-500 text-xs">{order.user_email}</p>}
              {(order.user_phone || order.shipping_phone) && (
                <p className="text-gray-500 text-xs">{order.user_phone || order.shipping_phone}</p>
              )}
            </div>
          </div>

          {/* Shipping address */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3 text-sm">Shipping Address</h2>
            <div className="text-sm text-gray-600 space-y-0.5">
              <p className="font-medium text-gray-900">{order.shipping_name}</p>
              <p>{order.shipping_phone}</p>
              <p>{order.shipping_line1}{order.shipping_line2 ? `, ${order.shipping_line2}` : ''}</p>
              <p>{order.shipping_city}, {order.shipping_state} – {order.shipping_pincode}</p>
              <p>{order.shipping_country}</p>
            </div>
            {order.tracking_number && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-500 font-medium">Tracking</p>
                <p className="text-sm font-mono text-brand mt-0.5">{order.tracking_number}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
