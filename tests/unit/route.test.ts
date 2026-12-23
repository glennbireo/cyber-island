import { describe, expect, it } from 'vitest';
import { currentLink, parseHash } from '@/core/route';

describe('hash routes, as the legacy shell read them', () => {
  it('shows home for #home, no hash and anything unknown', () => {
    for (const h of ['#home', '', '#', '#no-such-page', '#chat', '#tukk']) expect(parseHash(h)).toEqual({ view: 'home' });
  });

  it('shows the grown-ups page', () => {
    expect(parseHash('#grown-ups')).toEqual({ view: 'adults' });
  });

  it('opens an island, at a game when the id is one of its games', () => {
    expect(parseHash('#tuk')).toEqual({ view: 'island', island: 'tuk', game: null });
    expect(parseHash('#tuk-vault')).toEqual({ view: 'island', island: 'tuk', game: 'vault' });
    expect(parseHash('#lulu-bugs')).toEqual({ view: 'island', island: 'lulu', game: 'bugs' });
    // a game from another island, or no game, still opens the island
    expect(parseHash('#koki-vault')).toEqual({ view: 'island', island: 'koki', game: null });
    expect(parseHash('#koki-')).toEqual({ view: 'island', island: 'koki', game: null });
  });

  it('marks the header link for each page', () => {
    expect(currentLink(parseHash('#tuk-chat'))).toBe('#tuk');
    expect(currentLink(parseHash('#grown-ups'))).toBe('#grown-ups');
    expect(currentLink(parseHash('#whatever'))).toBe('#home');
  });
});
