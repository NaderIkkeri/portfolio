import type { Metadata, Viewport } from 'next';
import { Archivo, Bricolage_Grotesque } from 'next/font/google';
import type { ReactNode } from 'react';
import SmoothLinks from '@/components/SmoothLinks';
import { person } from '@/content';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' });
// Hisbuk's own heading font, used only in the Hisbuk section
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  preload: false,
});

export const metadata: Metadata = {
  title: `${person.name}, ${person.title}`,
  description: `${person.pitch} Work in AI, full stack, ERP and automation.`,
};

export const viewport: Viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${bricolage.variable}`}>
      <body>
        {children}
        <SmoothLinks />
      </body>
    </html>
  );
}
