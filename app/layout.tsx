import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const display = localFont({
  src: '../node_modules/@fontsource-variable/orbitron/files/orbitron-latin-wght-normal.woff2',
  weight: '400 900',
  variable: '--display',
  display: 'swap',
});
const text = localFont({
  src: '../node_modules/@fontsource-variable/oxanium/files/oxanium-latin-wght-normal.woff2',
  weight: '200 800',
  variable: '--text',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'HYELZOR — The future is yours to race',
  description:
    'Race through rain-soaked skyways and zero-gravity tunnels in HYELZOR. Meet the pilots, scout the circuits and join the beta.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable + ' ' + text.variable}>
      <body>{children}</body>
    </html>
  );
}
