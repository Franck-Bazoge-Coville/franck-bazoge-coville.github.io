import './globals.css';
import { Geist, JetBrains_Mono, Bricolage_Grotesque } from 'next/font/google';
import { SITE } from '../lib/site';

// Three families: Bricolage Grotesque for headings, Geist for reading, JetBrains Mono for labels, numbers and screens.
const sans = Geist({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-mono' });
const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--font-display' });

export const metadata = {
  title: `${SITE.name} · DevSecOps, CI/CD, web security`,
  description:
    'I build web apps and secure the pipelines that ship them. Engineering student at CY Tech, on exchange at the University of Tartu. Open to internships from June 2027.',
};

export const viewport = { themeColor: '#0072CE', colorScheme: 'light' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* lets CSS hide reveal targets only when JS will show them again */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
