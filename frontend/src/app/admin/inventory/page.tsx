'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AlertTriangle, Edit2, Check } from 'lucide-react';
import { adminAPI } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';

interface InventoryBook {
  id: string; title: string; author: string; stock: number; sold_count: number;
  price: number; cover_image?: string; genre?: string;
}

export default function AdminInventoryPage() {
  const [books, setBooks] = useState<InventoryBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStock, setEditStock] = useState('');
  const [editReason, setEditReason] = useState('');
  const [showLowOnly, setShowLowOnly] = useState(false);

  useEffect(() => {
    adminAPI.inventory.list()
      .then((res) => setBooks(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleUpdateStock = async (bookId: string) => {
    try {
      await adminAPI.inventory.update(bookId, { stock: parseInt(editStock), reason: editReason || 'Manual update' });
      setBooks((prev) => prev.map((b) => b.id === bookId ? { ...b, stock: parseInt(editStock) } : b));
      setEditingId(null);
      toast.success('Stock updated');
    } catch { toast.error('Failed to update stock'); }
  };

  const displayed = showLowOnly ? books.filter((b) => b.stock < 5) : books;
  const lowCount = books.filter((b) => b.stock < 5).length;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
          <p className="text-sm text-gray-500">{books.length} books · {lowCount} low stock</p>
        </div>
        {lowCount > 0 && (
          <button
            onClick={() => setShowLowOnly(!showLowOnly)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${showLowOnly ? 'bg-amber-500 text-white border-amber-500' : 'border-amber-400 text-amber-700 hover:bg-amber-50'}`}
          >
            <AlertTriangle className="h-4 w-4" />
            {showLowOnly ? 'Show All' : `${lowCount} Low Stock Alerts`}
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Book</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Price</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Sold</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Stock</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}><td colSpan={5}><div className="h-12 m-3 bg-gray-100 rounded animate-pulse" /></td></tr>
                ))
              ) : displayed.map((b) => (
                <tr key={b.id} className={`hover:bg-gray-50 ${b.stock === 0 ? 'bg-red-50' : b.stock < 5 ? 'bg-amber-50' : ''}`}>
                  <td className="px-4 py-3 flex items-center gap-3">
                    <Image src={b.cover_image || '/placeholder-book.svg'} alt={b.title} width={32} height={44} className="rounded object-cover h-11 w-8 shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900 line-clamp-1 max-w-50">{b.title}</p>
                      <p className="text-xs text-gray-500">{b.author}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">{formatPrice(b.price)}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{b.sold_count}</td>
                  <td className="px-4 py-3 text-right">
                    {editingId === b.id ? (
                      <div className="flex items-center justify-end gap-2">
                        <input
                          type="number"
                          min="0"
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          className="w-20 border border-gray-300 rounded-lg px-2 py-1 text-sm text-right focus:outline-none focus:ring-2 focus:ring-brand"
                        />
                        <input
                          type="text"
                          value={editReason}
                          onChange={(e) => setEditReason(e.target.value)}
                          placeholder="Reason"
                          className="w-28 border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none"
                        />
                      </div>
                    ) : (
                      <span className={`font-bold ${b.stock === 0 ? 'text-red-600' : b.stock < 5 ? 'text-amber-600' : 'text-gray-900'}`}>
                        {b.stock}
                        {b.stock === 0 && ' (Out)'}
                        {b.stock > 0 && b.stock < 5 && ' (Low)'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {editingId === b.id ? (
                      <div className="flex justify-center gap-1">
                        <button onClick={() => handleUpdateStock(b.id)} className="p-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg">
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setEditingId(null)} className="p-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-xs px-2">✕</button>
                      </div>
                    ) : (
                      <button onClick={() => { setEditingId(b.id); setEditStock(String(b.stock)); setEditReason(''); }} className="p-1.5 text-gray-500 hover:text-brand hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
