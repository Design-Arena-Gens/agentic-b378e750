import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'TriConnectAI | Real-Time Multi-Modal Translation Platform',
  description:
    'TriConnectAI bridges sign language, speech, and text for real-time, multi-user communication.',
  keywords: [
    'sign language translation',
    'speech to text',
    'real-time translation',
    'accessibility',
    'AI communication'
  ]
};

export default function RootLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-slate-950`}>{children}</body>
    </html>
  );
}
