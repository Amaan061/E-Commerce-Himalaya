'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, ChevronRight, Search } from 'lucide-react';
import { ordersAPI } from '@/lib/api';
import { Order } from '@/types';
import { formatPrice, formatDate, orderStatusLabel, orderStatusColor } from '@/lib/utils';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [trackInput, setTrackInput] = useState('');

  useEffect(() => {
    ordersAPI.list()
      .then((res) => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackInput.trim()) window.location.href = `/orders/${trackInput.trim()}`;
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="space-y-4 animate-pulse">
          {[1,2,3].map((i) => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        {/* Quick track */}
        <form onSubmit={handleTrack} className="flex gap-2 w-full sm:w-auto">
          <input
            type="text"
            value={trackInput}
            onChange={(e) => setTrackInput(e.target.value)}
            placeholder="Track by Order ID…"
            className="flex-1 sm:w-52 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
          />
          <button type="submit" className="px-3 py-2.5 bg-brand text-white rounded-lg hover:bg-brand-dark shrink-0">
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-700 font-medium">No orders yet</p>
          <p className="text-gray-500 text-sm mt-1 mb-5">Your order history will appear here</p>
          <Link href="/books" className="bg-brand text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-brand-dark transition-colors">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`} className="block bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{order.order_number}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatDate(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${orderStatusColor[order.status] || 'bg-gray-100 text-gray-600'}`}>
                    {orderStatusLabel[order.status] || order.status}
                  </span>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                <div className="text-xs text-gray-500">
                  {order.items?.length} item(s)
                </div>
                <span className="font-bold text-brand">{formatPrice(order.total)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
