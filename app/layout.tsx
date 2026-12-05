import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { configScript, readPublicConfig } from '../lib/config';
import './globals.css';

export const metadata: Metadata = {
  title: 'OwlMate',
  description: "Your child's wise study companion: CBSE exam practice with AI feedback.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Render per request so the settings come from the running container's environment.
  await connection();
  return (
    <html lang="en">
      <body>
        <script dangerouslySetInnerHTML={{ __html: configScript(readPublicConfig()) }} />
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
