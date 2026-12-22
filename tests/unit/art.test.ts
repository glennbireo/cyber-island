import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as scenes from '@/art/scenes';

const legacy = (f: string) => fs.readFileSync(path.resolve(__dirname, '../../legacy/site', f), 'utf8');

describe('scene drawings', () => {
  it('are copied from the legacy pages word for word', () => {
    const where: Record<string, string> = {
      LOGO: 'index.html',
      WAVES: 'index.html',
      TUK_SEA: 'tuk.html',
      TUK_HERO: 'tuk.html',
      TUK_STEPS: 'tuk.html',
      GEM: 'tuk.html',
      KOKI_LAND: 'koki.html',
      KOKI_HERO: 'koki.html',
      PHOTO_SCENE: 'koki.html',
      LULU_LAND: 'lulu.html',
      LULU_HERO: 'lulu.html',
    };
    expect(Object.keys(scenes).sort()).toEqual(Object.keys(where).sort());
    for (const [name, file] of Object.entries(where)) {
      const value = scenes[name as keyof typeof scenes];
      for (const part of ([] as string[]).concat(value)) {
        expect(part.length, name).toBeGreaterThan(100);
        expect(legacy(file).includes(part), name).toBe(true);
      }
    }
  });
});
