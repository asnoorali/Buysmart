import type { Metadata } from 'next';
import { Fraunces, Inter, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import ReduxProvider from '@/components/ReduxProvider';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ToastHost from '@/components/ToastHost';
import AuthInitializer from '@/components/AuthInitializer';
import DarkModeController from '@/components/DarkModeController';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: 'Buysmart — Modern Fashion, Considered',
  description:
    'A modern fashion destination with AI-powered recommendations, smart sizing, and a virtual dressing room.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${plexMono.variable}`}>
      <body>
        <ReduxProvider>
          <AuthInitializer />
          <DarkModeController />
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <ToastHost />
        </ReduxProvider>
      </body>
    </html>
  );
}
