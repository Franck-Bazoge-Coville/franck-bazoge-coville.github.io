import './globals.css';
import { IBM_Plex_Mono, Inter, Newsreader } from 'next/font/google';
import { SITE } from '../lib/site';

// Newsreader for headings, Inter for reading, Plex Mono for code, file names and coordinates.
const serif = Newsreader({ subsets: ['latin'], axes: ['opsz'], variable: '--font-serif' });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', preload: false });

export const metadata = {
  title: `${SITE.name} · DevSecOps, CI/CD, web security`,
  description:
    'I build web apps and secure the pipelines that ship them. Engineering student at CY Tech, on exchange at the University of Tartu. Open to internships from June 2027.',
};

export const viewport = { themeColor: '#0B120F', colorScheme: 'dark' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
