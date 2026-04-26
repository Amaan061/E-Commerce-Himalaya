import Link from 'next/link';
import { BookOpen, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <BookOpen className="h-24 w-24 text-gray-200" />
            <div className="absolute -bottom-1 -right-1 bg-brand text-white rounded-full p-1.5">
              <Search className="h-5 w-5" />
            </div>
          </div>
        </div>
        <h1 className="text-6xl font-bold text-gray-900 mb-2">404</h1>
        <h2 className="text-xl font-semibold text-gray-700 mb-3">Page Not Found</h2>
        <p className="text-gray-500 text-sm mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="bg-brand hover:bg-brand-dark text-white px-6 py-2.5 rounded-xl font-medium transition-colors"
          >
            Go Home
          </Link>
          <Link
            href="/books"
            className="border border-gray-300 hover:border-brand hover:text-brand text-gray-700 px-6 py-2.5 rounded-xl font-medium transition-colors"
          >
            Browse Books
          </Link>
        </div>
      </div>
    </div>
  );
}
