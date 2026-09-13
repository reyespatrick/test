import type { Metadata } from 'next';

import './globals.css';

export const metadata: Metadata = {
  title: 'Vitrine Artisans',
  description:
    'Des sites web pour les artisans et les très petites entreprises du bâtiment.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
