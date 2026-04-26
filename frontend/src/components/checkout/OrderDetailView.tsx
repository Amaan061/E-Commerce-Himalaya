'use client';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, CheckCircle2, Package, Truck, Home, Clock, Download } from 'lucide-react';
import { Order } from '@/types';
import { formatPrice, formatDate, orderStatusLabel, orderStatusColor, paymentStatusColor } from '@/lib/utils';

interface Props { order: Order; }

const steps = [
  { key: 'pending',    label: 'Order Placed', icon: Clock },
  { key: 'processing', label: 'Processing',   icon: CheckCircle2 },
  { key: 'shipped',    label: 'Shipped',      icon: Truck },
  { key: 'delivered',  label: 'Delivered',    icon: Home },
];

const stepOrder = ['pending','processing','shipped','delivered'];

export default function OrderDetailView({ order }: Props) {
  const currentStep = stepOrder.indexOf(order.status);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <Link href="/orders" className="flex items-center gap-1.5 text-sm text-brand hover:underline mb-5">
        <ChevronLeft className="h-4 w-4" /> Back to Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{order.order_number}</h1>
          <p className="text-sm text-gray-500">Placed on {formatDate(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${orderStatusColor[order.status] || ''}`}>
            {orderStatusLabel[order.status]}
          </span>
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${paymentStatusColor[order.payment_status] || ''}`}>
            {order.payment_status === 'paid' ? 'Paid' : order.payment_status}
          </span>
        </div>
      </div>

      {/* Tracker */}
      {!['cancelled','refunded'].includes(order.status) && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-5">
          <h2 className="font-semibold text-gray-900 mb-5 text-sm">Tracking</h2>
          <div className="flex items-center justify-between relative">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200" />
            <div className="absolute top-4 left-0 h-0.5 bg-green-500" style={{ width: `${(Math.max(0, currentStep) / (steps.length - 1)) * 100}%` }} />
            {steps.map((s, i) => {
              const Icon = s.icon;
              const done = i <= currentStep;
              return (
                <div key={s.key} className="relative flex flex-col items-center gap-1 z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${done ? 'bg-green-500' : 'bg-gray-200'}`}>
                    <Icon className={`h-4 w-4 ${done ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <span className={`text-xs ${done ? 'text-green-600 font-medium' : 'text-gray-400'} whitespace-nowrap`}>{s.label}</span>
                </div>
              );
            })}
          </div>
          {order.tracking_number && (
            <p className="text-xs text-center text-gray-500 mt-4">Tracking # <strong>{order.tracking_number}</strong></p>
          )}
          {order.estimated_delivery && (
            <p className="text-xs text-center text-gray-500 mt-1">Expected by <strong>{formatDate(order.estimated_delivery)}</strong></p>
          )}
        </div>
      )}

      {/* Status history */}
      {order.history && order.history.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-5">
          <h2 className="font-semibold text-gray-900 mb-3 text-sm">Status History</h2>
          <div className="space-y-3">
            {[...order.history].reverse().map((h, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <div className="flex flex-col items-center">
                  <div className={`w-2.5 h-2.5 rounded-full mt-1 ${i === 0 ? 'bg-green-500' : 'bg-gray-300'}`} />
                  {i < order.history.length - 1 && <div className="w-0.5 h-full bg-gray-200 mt-1" />}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{orderStatusLabel[h.status] || h.status}</p>
                  {h.note && <p className="text-xs text-gray-500">{h.note}</p>}
                  {h.created_at && <p className="text-xs text-gray-400">{formatDate(h.created_at)}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Items */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-5">
        <h2 className="font-semibold text-gray-900 mb-4 text-sm">Items Ordered</h2>
        <div className="space-y-4">
          {order.items?.map((item) => (
            <div key={item.id} className="flex gap-3">
              <Link href={`/books/${item.book_id}`}>
                <Image src={item.cover_image || '/placeholder-book.svg'} alt={item.title} width={48} height={64} className="rounded-lg object-cover h-16 w-12" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/books/${item.book_id}`} className="font-medium text-gray-900 text-sm hover:text-brand line-clamp-2">{item.title}</Link>
                <p className="text-xs text-gray-500">{item.author}</p>
                <p className="text-xs text-gray-500 mt-0.5">{formatPrice(item.price)} × {item.quantity}</p>
              </div>
              <p className="font-semibold text-gray-900 text-sm shrink-0">{formatPrice(item.subtotal)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 mt-4 pt-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount ({order.coupon_code})</span><span>−{formatPrice(order.discount)}</span></div>}
          <div className="flex justify-between text-gray-500"><span>Shipping</span><span>{order.shipping_charge > 0 ? formatPrice(order.shipping_charge) : <span className="text-green-600">FREE</span>}</span></div>
          <div className="flex justify-between font-bold text-gray-900 text-base pt-1 border-t border-gray-100"><span>Total</span><span>{formatPrice(order.total)}</span></div>
        </div>
      </div>

      {/* Address */}
      {order.shipping_line1 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-5">
          <h2 className="font-semibold text-gray-900 mb-2 text-sm">Delivery Address</h2>
          <p className="text-sm text-gray-700 font-medium">{order.shipping_name}</p>
          <p className="text-sm text-gray-500">{order.shipping_line1}{order.shipping_line2 ? `, ${order.shipping_line2}` : ''}</p>
          <p className="text-sm text-gray-500">{order.shipping_city}, {order.shipping_state} – {order.shipping_pincode}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button className="flex items-center gap-2 border border-gray-300 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
          <Download className="h-4 w-4" /> Download Invoice
        </button>
        <Link href="/books" className="flex items-center gap-2 bg-brand text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-brand-dark transition-colors">
          <Package className="h-4 w-4" /> Buy Again
        </Link>
      </div>
    </div>
  );
}
