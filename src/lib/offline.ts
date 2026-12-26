/** Heading fonts load only when a child first opens a card on that island, so save them ahead. */
const FONTS = ['chango-400', 'luckiest-guy-400', 'baloo-2-700'].map((f) => `/fonts/${f}-latin.woff2`);

/**
 * Saves the adventure's files in the browser, so it opens without internet next time
 * (public/sw.js). The page works the same if the browser can't do this.
 */
export async function saveForOffline() {
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/adventure' });
    const worker = registration.active ?? (await navigator.serviceWorker.ready).active;
    const loaded = performance.getEntriesByType('resource').map((r) => r.name);
    const save = [...loaded.filter((u) => /\/(_next\/static|fonts)\//.test(u)), ...FONTS];
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => document.documentElement.toggleAttribute('data-offline-ready', true);
    worker?.postMessage({ save }, [port2]);
  } catch {
    // private browsing, or service workers turned off
  }
}
