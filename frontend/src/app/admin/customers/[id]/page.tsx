'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, User, Mail, Phone, Calendar, ShoppingBag } from 'lucide-react';
import { adminAPI } from '@/lib/api';
import { formatPrice, formatDate, orderStatusColor, orderStatusLabel } from '@/lib/utils';
import toast from 'react-hot-toast';

interface CustomerDetail {
  id: string; name: string; email: string; phone?: string; created_at: string;
  orders: Array<{
    id: string; order_number: string; status: string; total: number;
    created_at: string; item_count: number;
  }>;
}

export default function AdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.customers.get(id)
      .then((res) => setCustomer(res.data))
      .catch(() => toast.error('Failed to load customer'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse max-w-3xl">
        <div className="h-6 w-48 bg-gray-200 rounded" />
        <div className="h-32 bg-gray-200 rounded-xl" />
        <div className="h-64 bg-gray-200 rounded-xl" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Customer not found.</p>
        <Link href="/admin/customers" className="text-brand hover:underline text-sm mt-2 block">Back to customers</Link>
      </div>
    );
  }

  const totalSpent = customer.orders.reduce((sum, o) => sum + Number(o.total), 0);

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.back()} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Customer Profile</h1>
      </div>

      <div className="space-y-5">
        {/* Profile card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-brand/10 rounded-full flex items-center justify-center shrink-0">
              <User className="h-7 w-7 text-brand" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-gray-900">{customer.name}</h2>
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span>{customer.email}</span>
                </div>
                {customer.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span>{customer.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  <span>Joined {formatDate(customer.created_at)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 gap-4 mt-5 pt-5 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{customer.orders.length}</p>
              <p className="text-xs text-gray-500 mt-0.5">Total Orders</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-brand tabular-nums">{formatPrice(totalSpent)}</p>
              <p className="text-xs text-gray-500 mt-0.5">Total Spent</p>
            </div>
          </div>
        </div>

        {/* Order history */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
            <ShoppingBag className="h-4 w-4 text-gray-400" />
            <h2 className="font-semibold text-gray-900 text-sm">Order History</h2>
          </div>
          {customer.orders.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">No orders yet.</p>
          ) : (
            <div className="divide-y divide-gray-50">
              {customer.orders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-brand group-hover:underline">{o.order_number}</p>
                    <p className="text-xs text-gray-400">{formatDate(o.created_at)} · {o.item_count} items</p>
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${orderStatusColor[o.status] || ''}`}>
                    {orderStatusLabel[o.status]}
                  </span>
                  <p className="text-sm font-bold text-gray-900 shrink-0 tabular-nums">{formatPrice(o.total)}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
