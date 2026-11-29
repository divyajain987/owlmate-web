import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'OwlMate',
  description: "Your child's wise study companion: CBSE exam practice with AI feedback.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <a href="/" className="brand">🦉 OwlMate</a>
          <nav>
            <a href="/practice">Practice</a>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
