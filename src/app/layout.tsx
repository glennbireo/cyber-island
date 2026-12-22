import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Cyber Islands',
  description:
    'A bright website where children learn cyber awareness and online safety by playing 16 mini-games on three cartoon islands: Tuk the turtle teaches safe gaming, Koki the cockatoo teaches spotting fakes, scams and bullying, and Lulu the cuscus teaches smart online habits. It has an island map, badges, printable PDF certificates for each island and a corner with lesson plans for teachers and parents.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
