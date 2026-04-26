'use client';
import { useEffect, useState } from 'react';
import { TrendingUp, ShoppingBag, BookOpen, AlertTriangle, BarChart3 } from 'lucide-react';
import { adminAPI } from '@/lib/api';
import { formatPrice, formatDate, orderStatusColor, orderStatusLabel } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';

interface DashboardData {
  salesToday: number;
  salesMonth: number;
  salesAllTime: number;
  totalOrders: number;
  popularBooks: Array<{ id: string; title: string; author: string; cover_image?: string; sold_count: number; stock: number; price: number }>;
  revenueGraph: Array<{ date: string; revenue: number; orders: number }>;
  lowStockAlerts: Array<{ id: string; title: string; author: string; stock: number; cover_image?: string }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.dashboard()
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1,2,3,4].map((i) => <div key={i} className="h-24 bg-gray-200 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!data) return <p className="text-gray-500">Failed to load dashboard data.</p>;

  const maxRevenue = Math.max(...data.revenueGraph.map((d) => d.revenue), 1);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Today's Sales",     value: formatPrice(data.salesToday),  icon: TrendingUp, color: 'bg-blue-50 text-blue-600' },
          { label: "This Month",        value: formatPrice(data.salesMonth),  icon: BarChart3,  color: 'bg-green-50 text-green-600' },
          { label: "All-Time Revenue",  value: formatPrice(data.salesAllTime), icon: TrendingUp, color: 'bg-purple-50 text-purple-600' },
          { label: "Total Orders",      value: data.totalOrders,              icon: ShoppingBag, color: 'bg-amber-50 text-amber-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} mb-3`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-xs text-gray-500 font-medium">{label}</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-1">Revenue — Last 30 Days</h2>
          <p className="text-xs text-gray-400 mb-4">{formatPrice(data.salesMonth)} this month</p>
          <div className="relative h-40">
            {/* Horizontal grid lines */}
            {[25, 50, 75].map((pct) => (
              <div
                key={pct}
                className="absolute left-0 right-0 border-t border-dashed border-gray-100"
                style={{ bottom: `${pct}%` }}
              />
            ))}
            {/* Bars as direct flex children so % height resolves correctly */}
            <div className="absolute inset-0 flex items-end gap-px">
              {data.revenueGraph.map((d, i) => (
                <div key={i} className="flex-1 relative group flex items-end h-full">
                  <div
                    className={`w-full rounded-t transition-colors ${
                      d.revenue > 0 ? 'bg-brand hover:bg-accent cursor-pointer' : 'bg-gray-100'
                    }`}
                    style={{
                      height: d.revenue > 0
                        ? `${Math.max(3, (d.revenue / maxRevenue) * 100)}%`
                        : '2px',
                    }}
                  />
                  {d.revenue > 0 && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-gray-900 text-white text-[10px] rounded-lg px-2 py-1 whitespace-nowrap z-10 pointer-events-none shadow-lg">
                      <span className="font-semibold">{formatPrice(d.revenue)}</span>
                      <span className="text-gray-400 ml-1">· {d.orders} {d.orders === 1 ? 'order' : 'orders'}</span>
                      <br />
                      <span className="text-gray-400">{d.date}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="absolute bottom-0 left-0 right-0 border-b-2 border-gray-100" />
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>{data.revenueGraph[0]?.date?.slice(5)}</span>
            <span>{data.revenueGraph[data.revenueGraph.length - 1]?.date?.slice(5)}</span>
          </div>
        </div>

        {/* Low stock */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="font-semibold text-gray-900">Low Stock Alerts</h2>
          </div>
          {data.lowStockAlerts.length === 0 ? (
            <p className="text-sm text-gray-500">All books are well stocked!</p>
          ) : (
            <div className="space-y-3">
              {data.lowStockAlerts.slice(0, 6).map((b) => (
                <div key={b.id} className="flex items-center gap-3">
                  <Image src={b.cover_image || '/placeholder-book.svg'} alt={b.title} width={32} height={44} className="rounded object-cover h-11 w-8 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">{b.title}</p>
                    <p className="text-xs text-gray-500">{b.author}</p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${b.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                    {b.stock === 0 ? 'Out' : `${b.stock} left`}
                  </span>
                </div>
              ))}
              <Link href="/admin/inventory" className="block text-xs text-brand hover:underline pt-1">
                View all inventory →
              </Link>
            </div>
          )}
        </div>

        {/* Popular books */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Top Selling Books</h2>
            <Link href="/admin/books" className="text-xs text-brand hover:underline">Manage →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th className="pb-2 font-medium">Book</th>
                  <th className="pb-2 font-medium text-right">Price</th>
                  <th className="pb-2 font-medium text-right">Stock</th>
                  <th className="pb-2 font-medium text-right">Sold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.popularBooks.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 flex items-center gap-3">
                      <Image src={b.cover_image || '/placeholder-book.svg'} alt={b.title} width={28} height={40} className="rounded object-cover h-10 w-7 shrink-0" />
                      <div>
                        <p className="font-medium text-gray-900 line-clamp-1">{b.title}</p>
                        <p className="text-xs text-gray-500">{b.author}</p>
                      </div>
                    </td>
                    <td className="py-2.5 text-right text-gray-700">{formatPrice(b.price)}</td>
                    <td className="py-2.5 text-right">
                      <span className={`text-xs font-medium ${b.stock < 5 ? 'text-red-600' : 'text-gray-700'}`}>{b.stock}</span>
                    </td>
                    <td className="py-2.5 text-right font-semibold text-brand">{b.sold_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
