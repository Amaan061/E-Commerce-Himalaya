'use client';
import { useEffect, useState } from 'react';
import { Search, User, ChevronRight } from 'lucide-react';
import { adminAPI } from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';
import Link from 'next/link';

interface Customer {
  id: string; name: string; email: string; phone?: string;
  created_at: string; order_count: number; total_spent: number;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async (q = search) => {
    setLoading(true);
    try {
      const res = await adminAPI.customers.list({ search: q, limit: 50 });
      setCustomers(res.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500">{customers.length} registered customers</p>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); load(search); }} className="flex gap-2 mb-5">
        <div className="flex border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-brand max-w-sm w-full">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className="flex-1 px-3 py-2 text-sm outline-none" />
          <button type="submit" className="px-3 bg-brand text-white"><Search className="h-4 w-4" /></button>
        </div>
      </form>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Customer</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Orders</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Total Spent</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={4}><div className="h-12 m-3 bg-gray-100 rounded animate-pulse" /></td></tr>
                ))
              ) : customers.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No customers found</td></tr>
              ) : customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => window.location.href = `/admin/customers/${c.id}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-brand/10 rounded-full flex items-center justify-center shrink-0">
                        <User className="h-4 w-4 text-brand" />
                      </div>
                      <div>
                        <p className="font-medium text-brand hover:underline">{c.name}</p>
                        <p className="text-xs text-gray-400">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-700">{c.order_count}</td>
                  <td className="px-4 py-3 text-right font-semibold text-brand">{formatPrice(c.total_spent)}</td>
                  <td className="px-4 py-3 text-right text-gray-500 text-xs">{formatDate(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
