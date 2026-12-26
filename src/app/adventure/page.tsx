import type { Metadata } from 'next';
import { Adventure } from '@/adventure/Adventure';

// The adventure's test address while it is being built (docs/ADVENTURE_PLAN.md, Stage 1).
// Search engines are asked to skip it until it replaces the front page in Stage 6.
export const metadata: Metadata = {
  title: 'Cyber Islands adventure (test)',
  description: 'A test of the Cyber Islands 3D adventure, still being built.',
  robots: { index: false, follow: false },
};

export default function AdventurePage() {
  return (
    <>
      <Adventure />
      <noscript>
        <p style={{ padding: 24 }}>Cyber Islands needs JavaScript to play the games.</p>
      </noscript>
    </>
  );
}
