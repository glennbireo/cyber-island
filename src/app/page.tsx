// Placeholder until Phase 3 builds the real pages. The games still live in legacy/site/.
export default function Home() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'var(--sea)', padding: 24, textAlign: 'center' }}>
      <div style={{ display: 'grid', gap: 16 }}>
        <h1 style={{ fontSize: 'clamp(36px, 5.4vw, 52px)' }}>Cyber Islands</h1>
        <p>The new site is being built. The games are coming soon.</p>
        <p style={{ fontSize: 16 }}>
          Developers: run <code>npm run legacy</code> to play the original site.
        </p>
      </div>
    </main>
  );
}
