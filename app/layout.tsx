import type { Metadata } from 'next';
import './globals.css';
import { QueryClientProvider } from '@tanstack/react-query';
import { UserProvider } from '@/lib/UserContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import { queryClient } from '@/lib/queryClient';
import Providers from './providers';

export const metadata: Metadata = {
  title: 'Vouche - Friend-Based Dating',
  description: 'Exclusive dating through friends. Real connections, verified by the people who know you best.',
  openGraph: {
    title: 'Vouche - Friend-Based Dating',
    description: 'Exclusive dating through friends. Real connections, verified by the people who know you best.',
    type: 'website',
    images: ['https://replit.com/public/images/opengraph.png'],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@replit',
    title: 'Vouche - Friend-Based Dating',
    description: 'Exclusive dating through friends. Real connections, verified by the people who know you best.',
    images: ['https://replit.com/public/images/opengraph.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

