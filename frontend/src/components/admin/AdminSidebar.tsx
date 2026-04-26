'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, BookOpen, ShoppingBag, Package, Users, LogOut, ChevronLeft } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';

const navItems = [
  { href: '/admin',            icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/books',      icon: BookOpen,         label: 'Books' },
  { href: '/admin/orders',     icon: ShoppingBag,      label: 'Orders' },
  { href: '/admin/inventory',  icon: Package,          label: 'Inventory' },
  { href: '/admin/customers',  icon: Users,            label: 'Customers' },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => { logout(); router.push('/'); };

  return (
    <aside className="w-56 bg-brand text-white flex flex-col shrink-0 min-h-screen">
      {/* Logo */}
      <div className="p-5 border-b border-blue-700">
        <p className="font-bold text-base">Himalaya Admin</p>
        <p className="text-xs text-blue-300 mt-0.5">{user?.name}</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${active ? 'bg-white/20 text-white font-medium' : 'text-blue-200 hover:bg-white/10 hover:text-white'}`}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-blue-700 space-y-1">
        <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-white/10 hover:text-white transition-colors">
          <ChevronLeft className="h-4 w-4" /> Back to Store
        </Link>
        <button onClick={handleLogout} className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-white/10 hover:text-red-300 transition-colors">
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
