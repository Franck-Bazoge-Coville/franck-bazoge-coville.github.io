import './globals.css';
import { Bagel_Fat_One, DM_Sans } from 'next/font/google';

// Two typefaces only: a chunky display face for headlines, a clean sans for everything else.
const display = Bagel_Fat_One({ subsets: ['latin'], weight: '400', variable: '--font-display' });
const sans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-sans' });

export const metadata = {
  title: 'Franck Bazoge--Coville · Projects',
  description: 'Engineering student at CY Tech, on exchange at the University of Tartu. Web platforms, DevOps and security.',
};

export const viewport = { themeColor: '#f6b8d1' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* lets CSS hide reveal targets only when JS will show them again */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
