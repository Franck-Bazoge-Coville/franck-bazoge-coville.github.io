import './globals.css';
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from 'next/font/google';

const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif' });
const sans = Inter_Tight({ subsets: ['latin'], variable: '--font-sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata = {
  title: 'Franck Bazoge--Coville · Projects',
  description: 'Engineering student at CY Tech, on exchange at the University of Tartu. Web platforms, DevOps and security.',
};

export const viewport = { themeColor: '#0a0b0d' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
