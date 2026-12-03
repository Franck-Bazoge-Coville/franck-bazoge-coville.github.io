import './globals.css';
import { Geist, Geist_Mono } from 'next/font/google';
import { SITE } from '../lib/site';

// Two families only: one sans for everything, one mono for meta, tags, numbers and diagrams.
const sans = Geist({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans' });
const mono = Geist_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

export const metadata = {
  title: `${SITE.name} · DevSecOps, CI/CD, web security`,
  description:
    'I build web apps and secure the pipelines that ship them. Engineering student at CY Tech, on exchange at the University of Tartu. Open to internships from June 2027.',
};

export const viewport = { themeColor: '#0B0D10', colorScheme: 'dark' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* lets CSS hide reveal targets only when JS will show them again */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
