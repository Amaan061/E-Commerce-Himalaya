import Link from 'next/link';
import { BookOpen, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-7 w-7 text-accent" />
              <div>
                <p className="font-bold text-lg leading-none">Himalaya</p>
                <p className="text-xs text-blue-300 leading-none">BOOK STORE</p>
              </div>
            </div>
            <p className="text-blue-200 text-sm leading-relaxed">
              Your trusted source for books since 1985. Bringing stories and knowledge to doorsteps across India.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4 text-accent">Quick Links</h3>
            <ul className="space-y-2 text-sm text-blue-200">
              {[['/', 'Home'], ['/books', 'All Books'], ['/books?featured=true', 'Featured Books'], ['/cart', 'Cart'], ['/orders', 'Track Order']].map(([href, label]) => (
                <li key={href}><Link href={href} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Genres */}
          <div>
            <h3 className="font-semibold mb-4 text-accent">Browse Genres</h3>
            <ul className="space-y-2 text-sm text-blue-200">
              {[['fiction', 'Fiction'], ['non-fiction', 'Non-Fiction'], ['science-fiction', 'Sci-Fi'], ['biography', 'Biography'], ['self-help', 'Self-Help'], ['business-finance', 'Business']].map(([slug, label]) => (
                <li key={slug}><Link href={`/books?genre=${slug}`} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4 text-accent">Contact Us</h3>
            <ul className="space-y-3 text-sm text-blue-200">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-accent" />
                <span>123, Book Market Road, Delhi — 110001</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-accent" />
                <span>+91-98765-43210</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent" />
                <span>hello@himalayabooks.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-blue-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-blue-300 text-center sm:text-left">
          <p>© {new Date().getFullYear()} Himalaya Book Store. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            <Link href="#" className="hover:text-white">Privacy Policy</Link>
            <Link href="#" className="hover:text-white">Terms of Service</Link>
            <Link href="#" className="hover:text-white">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
