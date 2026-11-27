import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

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
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
