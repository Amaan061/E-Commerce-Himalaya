import { ordersAPI } from '@/lib/api';
import { Order } from '@/types';
import OrderDetailView from '@/components/checkout/OrderDetailView';

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const res = await ordersAPI.get(id);
    return <OrderDetailView order={res.data as Order} />;
  } catch {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-600">Order not found.</p>
      </div>
    );
  }
}
