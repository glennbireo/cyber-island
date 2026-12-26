// How a sentence finds its sound file. Lines are spoken a sentence at a time, so "Good call!" is
// one small file however many lines begin with it. The name comes from the words themselves, so
// a changed line needs a new file, and a test fails until it has one.
import type { IslandId } from '@/content/islands';

/** Change this to make every voice again under new names (devices keep old files) */
const TAKE = 1;

/** Splits after . ! or ?, but not inside "Tap Real or fake? when you're ready." */
export const sentences = (text: string): string[] => text.split(/(?<=[.!?]["']?)\s+(?![a-z])/).filter(Boolean);

/** A short, steady name for some words (the cyrb53 hash) */
function hash(text: string) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** One MP3 for every sentence: the one format that every browser can play */
export const voiceFile = (who: IslandId, sentence: string) => `${who}/${hash(`${TAKE}|${sentence}`)}.mp3`;
export const VOICES = '/voice/en/';
