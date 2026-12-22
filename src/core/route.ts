// Hash routes, as in the legacy shell's route(): #home, #tuk, #tuk-vault, #grown-ups.
// Anything else shows the home page. A game id that the island doesn't have is ignored.
import { ISLANDS, gameIds, type IslandId } from '@/content/islands';

export type Route = { view: 'home' } | { view: 'adults' } | { view: 'island'; island: IslandId; game: string | null };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '');
  if (h === 'grown-ups') return { view: 'adults' };
  const i = h.indexOf('-');
  const k = i < 0 ? h : h.slice(0, i);
  const g = i < 0 ? '' : h.slice(i + 1);
  const island = ISLANDS.find((x) => x.id === k);
  if (!island) return { view: 'home' };
  return { view: 'island', island: island.id, game: gameIds(island.id).includes(g) ? g : null };
}

/** The header link that is current for a route: '#home', '#tuk', … or '#grown-ups'. */
export const currentLink = (r: Route) => (r.view === 'adults' ? '#grown-ups' : r.view === 'island' ? `#${r.island}` : '#home');
