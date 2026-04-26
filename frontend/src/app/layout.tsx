import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import ConditionalLayout from '@/components/layout/ConditionalLayout';
import ErrorBoundary from '@/components/ui/ErrorBoundary';

export const metadata: Metadata = {
  title: 'Himalaya Book Store — Books Delivered to Your Door',
  description: 'Shop thousands of books online at Himalaya Book Store. Best prices, fast delivery across India.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">
        <ErrorBoundary>
          <ConditionalLayout>{children}</ConditionalLayout>
        </ErrorBoundary>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </body>
    </html>
  );
}
