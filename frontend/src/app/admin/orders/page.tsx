'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, ChevronDown } from 'lucide-react';
import { adminAPI } from '@/lib/api';
import { formatPrice, formatDate, orderStatusLabel, orderStatusColor } from '@/lib/utils';
import toast from 'react-hot-toast';

interface AdminOrder {
  id: string; order_number: string; status: string; payment_status: string;
  total: number; created_at: string; user_name?: string; user_email?: string; item_count: number;
}

const statuses = ['', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = async (q = search, s = statusFilter, pg = page) => {
    setLoading(true);
    try {
      const res = await adminAPI.orders.list({ page: pg, limit: 20, search: q, status: s });
      setOrders(res.data.orders);
      setTotal(res.data.total);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      await adminAPI.orders.updateStatus(orderId, { status: newStatus });
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
      toast.success(`Order marked as ${orderStatusLabel[newStatus]}`);
    } catch { toast.error('Failed to update status'); } finally { setUpdatingId(null); }
  };

  const totalPages = Math.ceil(total / 20);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
          <p className="text-sm text-gray-500">{total} orders total</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); load(search, statusFilter, 1); }} className="flex gap-2">
          <div className="flex border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-brand">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order / customer..." className="px-3 py-2 text-sm outline-none w-56" />
            <button type="submit" className="px-3 bg-brand text-white"><Search className="h-4 w-4" /></button>
          </div>
        </form>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); load(search, e.target.value, 1); }}
            className="appearance-none border border-gray-300 rounded-lg pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand bg-white"
          >
            <option value="">All Statuses</option>
            {statuses.filter(Boolean).map((s) => <option key={s} value={s}>{orderStatusLabel[s]}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Order</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Customer</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Amount</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">Payment</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-8 bg-gray-100 rounded animate-pulse" /></td></tr>
                ))
              ) : orders.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium text-brand hover:underline">{o.order_number}</Link>
                    <p className="text-xs text-gray-400">{formatDate(o.created_at)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{o.user_name || 'Guest'}</p>
                    <p className="text-xs text-gray-400 truncate max-w-40">{o.user_email}</p>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">
                    {formatPrice(o.total)}
                    <p className="text-xs text-gray-400">{o.item_count} items</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${o.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {o.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${orderStatusColor[o.status] || ''}`}>
                      {orderStatusLabel[o.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="relative inline-block">
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        disabled={updatingId === o.id || ['delivered', 'cancelled', 'refunded'].includes(o.status)}
                        className="appearance-none text-xs border border-gray-300 rounded-lg pl-2 pr-6 py-1 focus:outline-none disabled:opacity-50 bg-white"
                      >
                        {['pending','processing','shipped','delivered','cancelled'].map((s) => (
                          <option key={s} value={s}>{orderStatusLabel[s]}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400 pointer-events-none" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-1 p-4 border-t border-gray-100">
            <button onClick={() => { setPage(p => p-1); load(search, statusFilter, page-1); }} disabled={page <= 1} className="px-3 py-1.5 border rounded-lg text-xs disabled:opacity-40">‹</button>
            <span className="text-xs text-gray-500 px-3">{page} / {totalPages}</span>
            <button onClick={() => { setPage(p => p+1); load(search, statusFilter, page+1); }} disabled={page >= totalPages} className="px-3 py-1.5 border rounded-lg text-xs disabled:opacity-40">›</button>
          </div>
        )}
      </div>
    </div>
  );
}
