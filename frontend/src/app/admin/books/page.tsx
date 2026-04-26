'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Plus, Search, Edit2, Trash2, X } from 'lucide-react';
import { adminAPI, booksAPI } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import { Genre } from '@/types';

interface AdminBook {
  id: string; title: string; author: string; price: number; stock: number;
  cover_image?: string; genre?: string; is_featured: boolean; is_active: boolean; isbn?: string;
}

interface BookForm {
  title: string; author: string; publisher: string; isbn: string; description: string;
  price: string; mrp: string; genre_id: string; language: string; pages: string;
  cover_image: string; stock: string; is_featured: boolean;
}

const emptyForm: BookForm = {
  title: '', author: '', publisher: '', isbn: '', description: '',
  price: '', mrp: '', genre_id: '', language: 'English', pages: '',
  cover_image: '', stock: '0', is_featured: false,
};

export default function AdminBooksPage() {
  const [books, setBooks] = useState<AdminBook[]>([]);
  const [total, setTotal] = useState(0);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<AdminBook | null>(null);
  const [form, setForm] = useState<BookForm>(emptyForm);

  const load = async (q = search, pg = page) => {
    setLoading(true);
    try {
      const [bRes, gRes] = await Promise.all([
        adminAPI.books.list({ page: pg, limit: 20, search: q }),
        booksAPI.genres(),
      ]);
      setBooks(bRes.data.books);
      setTotal(bRes.data.total);
      setGenres(gRes.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); load(search, 1); };

  const openAdd = () => { setEditingBook(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (b: AdminBook) => {
    setEditingBook(b);
    setForm({ title: b.title, author: b.author, publisher: '', isbn: b.isbn || '', description: '', price: String(b.price), mrp: '', genre_id: '', language: 'English', pages: '', cover_image: b.cover_image || '', stock: String(b.stock), is_featured: b.is_featured });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...form, price: parseFloat(form.price), mrp: form.mrp ? parseFloat(form.mrp) : undefined, pages: form.pages ? parseInt(form.pages) : undefined, stock: parseInt(form.stock), genre_id: form.genre_id || undefined };
      if (editingBook) {
        await adminAPI.books.update(editingBook.id, payload);
        toast.success('Book updated!');
      } else {
        await adminAPI.books.create(payload);
        toast.success('Book added!');
      }
      setModalOpen(false);
      load();
    } catch { toast.error('Failed to save book'); }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Deactivate "${title}"?`)) return;
    await adminAPI.books.delete(id);
    toast.success('Book deactivated');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Book Management</h1>
          <p className="text-sm text-gray-500">{total} books total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-brand hover:bg-brand-dark text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
          <Plus className="h-4 w-4" /> Add Book
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-5">
        <div className="flex flex-1 max-w-sm border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-brand">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search books..." className="flex-1 px-3 py-2 text-sm outline-none" />
          <button type="submit" className="px-3 bg-brand text-white"><Search className="h-4 w-4" /></button>
        </div>
      </form>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Book</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Price</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Stock</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={5} className="px-4 py-3"><div className="h-8 bg-gray-100 rounded animate-pulse" /></td></tr>
                ))
              ) : books.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 flex items-center gap-3">
                    <Image src={b.cover_image || '/placeholder-book.svg'} alt={b.title} width={32} height={44} className="rounded object-cover h-11 w-8 shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900 line-clamp-1 max-w-[240px]">{b.title}</p>
                      <p className="text-xs text-gray-500">{b.author}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-700">{formatPrice(b.price)}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`text-xs font-medium ${b.stock < 5 ? 'text-red-600' : 'text-gray-700'}`}>{b.stock}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${b.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {b.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(b)} className="p-1.5 text-gray-500 hover:text-brand hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(b.id, b.title)} className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">{editingBook ? 'Edit Book' : 'Add New Book'}</h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {[
                { label: 'Title *', key: 'title', required: true, type: 'text' },
                { label: 'Author *', key: 'author', required: true, type: 'text' },
                { label: 'Publisher', key: 'publisher', required: false, type: 'text' },
                { label: 'ISBN', key: 'isbn', required: false, type: 'text' },
                { label: 'Cover Image URL', key: 'cover_image', required: false, type: 'url' },
              ].map(({ label, key, required, type }) => (
                <div key={key}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label>
                  <input type={type} required={required} value={form[key as keyof BookForm] as string} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Price (₹) *', key: 'price', required: true },
                  { label: 'MRP (₹)', key: 'mrp', required: false },
                  { label: 'Stock *', key: 'stock', required: true },
                  { label: 'Pages', key: 'pages', required: false },
                ].map(({ label, key, required }) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label>
                    <input type="number" min="0" required={required} value={form[key as keyof BookForm] as string} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
                  </div>
                ))}
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Genre</label>
                <select value={form.genre_id} onChange={(e) => setForm({ ...form, genre_id: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand">
                  <option value="">Select genre</option>
                  {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Description</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand resize-none" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="accent-brand" />
                <span className="text-sm text-gray-700">Mark as Featured</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="flex-1 bg-brand hover:bg-brand-dark text-white py-2.5 rounded-xl text-sm font-medium">{editingBook ? 'Update' : 'Add Book'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
