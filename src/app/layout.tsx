import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { THEME_INIT_SCRIPT } from '@/components/ui/ThemeToggle';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'White Wheels — Premium Fleet Transport',
  description: 'Book rides and courier deliveries with White Wheels. Group bookings, secure payments, and reliable fleet transport across Southwest Nigeria.',
  keywords: ['ride booking', 'courier', 'fleet transport', 'group booking', 'Nigeria'],
  openGraph: {
    title: 'White Wheels — Premium Fleet Transport',
    description: 'Book rides and courier deliveries with White Wheels.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the theme class is set by the inline script before React loads.
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
