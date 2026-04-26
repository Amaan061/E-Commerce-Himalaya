'use client';
import Link from 'next/link';
import { CheckCircle2, Package, Truck, Home, Download } from 'lucide-react';
import { Order } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';

interface Props { order: Order; }

const steps = [
  { key: 'pending',    label: 'Order Placed', icon: CheckCircle2 },
  { key: 'processing', label: 'Processing',   icon: Package },
  { key: 'shipped',    label: 'Shipped',      icon: Truck },
  { key: 'delivered',  label: 'Delivered',    icon: Home },
];

const stepIndex = (s: string) => ['pending','processing','shipped','delivered'].indexOf(s);

export default function OrderConfirmation({ order }: Props) {
  const currentStep = stepIndex(order.status);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      {/* Success header */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Order Confirmed!</h1>
        <p className="text-gray-500 mt-1">Thank you for your purchase. Your books are on their way!</p>
        <div className="mt-3 inline-flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-4 py-1.5">
          <span className="text-xs text-gray-500">Order ID:</span>
          <span className="text-sm font-bold text-brand">{order.order_number}</span>
        </div>
      </div>

      {/* Order tracker */}
      {!['cancelled','refunded'].includes(order.status) && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-5">Order Status</h2>
          <div className="flex items-center justify-between relative">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200" />
            <div
              className="absolute top-4 left-0 h-0.5 bg-green-500 transition-all"
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            />
            {steps.map((step, i) => {
              const Icon = step.icon;
              const done = i <= currentStep;
              return (
                <div key={step.key} className="relative flex flex-col items-center gap-1 z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${done ? 'bg-green-500' : 'bg-gray-200'}`}>
                    <Icon className={`h-4 w-4 ${done ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <span className={`text-xs font-medium ${done ? 'text-green-600' : 'text-gray-400'} whitespace-nowrap`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
          {order.estimated_delivery && (
            <p className="text-xs text-center text-gray-500 mt-4">
              Estimated delivery by <strong>{formatDate(order.estimated_delivery)}</strong>
            </p>
          )}
        </div>
      )}

      {/* Order details */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Order Details</h2>
        <div className="space-y-3 mb-4">
          {order.items?.map((item) => (
            <div key={item.id} className="flex justify-between items-center text-sm">
              <div>
                <p className="font-medium text-gray-900">{item.title}</p>
                <p className="text-xs text-gray-500">{item.author} × {item.quantity}</p>
              </div>
              <p className="font-semibold text-gray-900">{formatPrice(item.subtotal)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 pt-3 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>−{formatPrice(order.discount)}</span></div>}
          <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{order.shipping_charge > 0 ? formatPrice(order.shipping_charge) : <span className="text-green-600">FREE</span>}</span></div>
          <div className="flex justify-between font-bold text-gray-900 text-base"><span>Total Paid</span><span>{formatPrice(order.total)}</span></div>
        </div>
      </div>

      {/* Delivery address */}
      {order.shipping_line1 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
          <h3 className="font-semibold text-gray-900 mb-2">Delivery Address</h3>
          <p className="text-sm text-gray-700">{order.shipping_name}</p>
          <p className="text-sm text-gray-500">{order.shipping_line1}{order.shipping_line2 ? `, ${order.shipping_line2}` : ''}</p>
          <p className="text-sm text-gray-500">{order.shipping_city}, {order.shipping_state} {order.shipping_pincode}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/orders" className="flex-1 flex items-center justify-center gap-2 border border-brand text-brand py-3 rounded-xl font-medium hover:bg-blue-50 transition-colors text-sm">
          <Package className="h-4 w-4" /> View My Orders
        </Link>
        <button className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-xl font-medium transition-colors text-sm">
          <Download className="h-4 w-4" /> Download Invoice
        </button>
        <Link href="/books" className="flex-1 flex items-center justify-center gap-2 bg-brand hover:bg-brand-dark text-white py-3 rounded-xl font-medium transition-colors text-sm">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
