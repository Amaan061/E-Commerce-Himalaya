'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { User, Package, Heart, MapPin, Settings, LogOut, Plus, Trash2, Star } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { authAPI, usersAPI, ordersAPI } from '@/lib/api';
import { formatPrice, formatDate, orderStatusLabel, orderStatusColor } from '@/lib/utils';
import { Order, Address, Book } from '@/types';
import Link from 'next/link';
import toast from 'react-hot-toast';

const tabs = [
  { key: 'orders',    label: 'My Orders',    icon: Package },
  { key: 'wishlist',  label: 'Wishlist',     icon: Heart },
  { key: 'addresses', label: 'Addresses',    icon: MapPin },
  { key: 'settings',  label: 'Settings',     icon: Settings },
];

export default function AccountPage() {
  const router = useRouter();
  const { user, logout, setAuth } = useAuthStore();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<Book[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    if (!user) { router.push('/auth/login'); return; }
    const load = async () => {
      setLoading(true);
      try {
        const [o, w, a] = await Promise.all([
          ordersAPI.list(), usersAPI.wishlist(), usersAPI.addresses()
        ]);
        setOrders(o.data);
        setWishlist(w.data);
        setAddresses(a.data);
      } catch {} finally { setLoading(false); }
    };
    load();
  }, [user, router]);

  const handleLogout = () => { logout(); router.push('/'); };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authAPI.updateProfile(profileForm);
      setAuth(res.data, localStorage.getItem('token') || '');
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authAPI.changePassword(pwdForm);
      toast.success('Password changed!');
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch { toast.error('Failed to change password'); }
  };

  const handleRemoveWishlist = async (bookId: string) => {
    await usersAPI.removeFromWishlist(bookId);
    setWishlist((w) => w.filter((b) => b.id !== bookId));
    toast.success('Removed from wishlist');
  };

  const handleDeleteAddress = async (id: string) => {
    await usersAPI.deleteAddress(id);
    setAddresses((a) => a.filter((x) => x.id !== id));
    toast.success('Address deleted');
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Profile header */}
      <div className="bg-linear-to-r from-brand to-[#0f2a44] rounded-2xl p-4 sm:p-6 text-white mb-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-full flex items-center justify-center shrink-0">
            <User className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-base sm:text-xl font-bold truncate">{user.name}</h1>
            <p className="text-blue-200 text-xs sm:text-sm truncate">{user.email}</p>
            {user.role === 'admin' && (
              <span className="mt-1 inline-block text-xs bg-accent text-white px-2 py-0.5 rounded-full font-medium">Admin</span>
            )}
          </div>
          <button onClick={handleLogout} className="shrink-0 flex items-center gap-1.5 text-xs sm:text-sm text-blue-200 hover:text-white transition-colors">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Sidebar — horizontal scroll on mobile, vertical on sm+ */}
        <aside className="sm:w-48 shrink-0">
          <nav className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex sm:flex-col overflow-x-auto">
              {tabs.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex items-center gap-2 shrink-0 sm:shrink sm:w-full px-4 py-3 text-sm transition-colors whitespace-nowrap ${activeTab === key ? 'bg-brand text-white font-medium' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1,2,3].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-xl" />)}
            </div>
          ) : (
            <>
              {/* Orders */}
              {activeTab === 'orders' && (
                <div className="space-y-3">
                  <h2 className="font-semibold text-gray-900">My Orders ({orders.length})</h2>
                  {orders.length === 0 ? (
                    <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
                      <Package className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">No orders yet</p>
                      <Link href="/books" className="text-brand text-sm underline mt-2 block">Start Shopping</Link>
                    </div>
                  ) : orders.map((order) => (
                    <Link key={order.id} href={`/orders/${order.id}`} className="block bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-gray-900 truncate">{order.order_number}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{formatDate(order.created_at)} · {order.items?.length} items</p>
                        </div>
                        <span className={`shrink-0 text-xs font-medium px-2 py-1 rounded-full ${orderStatusColor[order.status] || ''}`}>
                          {orderStatusLabel[order.status]}
                        </span>
                      </div>
                      <div className="mt-2 pt-2 border-t border-gray-50 flex justify-end">
                        <span className="font-bold text-brand text-sm">{formatPrice(order.total)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Wishlist */}
              {activeTab === 'wishlist' && (
                <div>
                  <h2 className="font-semibold text-gray-900 mb-3">Wishlist ({wishlist.length})</h2>
                  {wishlist.length === 0 ? (
                    <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
                      <Heart className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">Your wishlist is empty</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {wishlist.map((book: Book) => (
                        <div key={book.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                          <Link href={`/books/${book.id}`} className="relative block aspect-3/4 bg-gray-100">
                            <Image src={book.cover_image || '/placeholder-book.svg'} alt={book.title} fill className="object-cover" sizes="200px" />
                          </Link>
                          <div className="p-3">
                            <p className="text-xs font-medium text-gray-900 line-clamp-2">{book.title}</p>
                            <p className="text-xs text-gray-500">{book.author}</p>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-sm font-bold text-brand">{formatPrice(book.price)}</span>
                              <button onClick={() => handleRemoveWishlist(book.id)} className="p-1 text-gray-400 hover:text-red-500">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Addresses */}
              {activeTab === 'addresses' && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold text-gray-900">Saved Addresses</h2>
                    <button className="flex items-center gap-1.5 text-sm text-brand border border-brand px-3 py-1.5 rounded-lg hover:bg-blue-50">
                      <Plus className="h-3.5 w-3.5" /> Add Address
                    </button>
                  </div>
                  {addresses.length === 0 ? (
                    <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
                      <MapPin className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">No saved addresses</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {addresses.map((addr) => (
                        <div key={addr.id} className="bg-white rounded-xl border border-gray-100 p-4 relative">
                          {addr.is_default && (
                            <span className="absolute top-3 right-3 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Default</span>
                          )}
                          <p className="font-medium text-gray-900 text-sm">{addr.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{addr.phone}</p>
                          <p className="text-xs text-gray-600 mt-1">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                          <p className="text-xs text-gray-600">{addr.city}, {addr.state} – {addr.pincode}</p>
                          <button onClick={() => handleDeleteAddress(addr.id)} className="mt-2 text-xs text-red-500 hover:underline">Remove</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Settings */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  {/* Profile */}
                  <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <h3 className="font-semibold text-gray-900 mb-4">Profile Information</h3>
                    <form onSubmit={handleSaveProfile} className="space-y-3">
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Full Name</label>
                        <input type="text" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Phone</label>
                        <input type="tel" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Email</label>
                        <input type="email" value={user.email} readOnly className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-500" />
                      </div>
                      <button type="submit" className="bg-brand hover:bg-brand-dark text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
                        Save Changes
                      </button>
                    </form>
                  </div>

                  {/* Change password */}
                  <div className="bg-white rounded-xl border border-gray-100 p-5">
                    <h3 className="font-semibold text-gray-900 mb-4">Change Password</h3>
                    <form onSubmit={handleChangePassword} className="space-y-3">
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Current Password</label>
                        <input type="password" value={pwdForm.currentPassword} onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} required className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">New Password</label>
                        <input type="password" value={pwdForm.newPassword} onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })} required minLength={6} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
                      </div>
                      <button type="submit" className="bg-gray-800 hover:bg-gray-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
                        Update Password
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
