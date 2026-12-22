'use client';
// The whole site on one page, routed by the hash as the legacy shell was: #home, #tuk,
// #tuk-vault, #grown-ups. Nothing is drawn until the browser has read the hash and the
// badges, so the first thing a child sees is already right.
import { useEffect, useLayoutEffect } from 'react';
import { startApp, useApp } from '@/state/app';
import { Symbols } from './ui';
import { Bar, GrownUps, Home } from './Shell';
import { IslandPage } from './Island';
import { CertificateDialog } from './CertificateDialog';

export function App() {
  useEffect(startApp, []);
  const ready = useApp((s) => s.ready);
  const route = useApp((s) => s.route);
  const visit = useApp((s) => s.visit);

  // In the legacy shell, "#home" was also the id of the home page's scrolling <main>, so
  // following the link focused it, as browsers do with a link's target. Here the page is
  // drawn after the browser follows the link, so focus it the same way.
  useLayoutEffect(() => {
    if (route.view !== 'home' || location.hash !== '#home') return;
    document.getElementById('home')?.focus({ preventScroll: true });
  }, [route, visit]);

  if (!ready) return null;
  return (
    <>
      <Symbols />
      <Bar />
      {route.view === 'home' && <Home />}
      {route.view === 'island' && <IslandPage key={route.island} id={route.island} />}
      {route.view === 'adults' && <GrownUps />}
      <CertificateDialog />
    </>
  );
}
