import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    template: '%s | AI Marketing OS',
    default: 'AI Marketing OS — Create. Schedule. Grow.',
  },
  description: 'All-in-one AI Marketing OS. Generate videos, schedule social media, manage campaigns and leads — from one premium dashboard.',
  keywords: ['AI video', 'social media', 'marketing', 'SaaS', 'content creation', 'avatar video'],
  authors: [{ name: 'AI Marketing OS' }],
  creator: 'AI Marketing OS',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'AI Marketing OS',
  },
  openGraph: {
    type: 'website',
    title: 'AI Marketing OS',
    description: 'All-in-one AI Marketing OS for businesses',
    siteName: 'AI Marketing OS',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0f1014',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className={`${inter.variable} font-sans min-h-screen`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'hsl(224 15% 12%)',
              color: 'hsl(213 31% 91%)',
              border: '1px solid hsl(224 15% 18%)',
              borderRadius: '0.75rem',
            },
            success: { iconTheme: { primary: '#10b981', secondary: 'white' } },
            error: { iconTheme: { primary: '#ef4444', secondary: 'white' } },
          }}
        />
      </body>
    </html>
  );
}
