import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { CertificateId } from '@/content/islands';
import { certificatePdf } from '@/certificate/pdf';
import {
  certificateAlt,
  certificateFilename,
  certificateHeading,
  certificateItems,
  cleanName,
  formatDate,
  pictureIds,
  pictureRow,
  type TextItem,
} from '@/certificate/layout';
import { paintCertificate } from '@/certificate/paint';

const GOLDEN = path.resolve(__dirname, '../golden/certificates.spec.ts');
const FIXED_DATE = new Date('2026-12-22T10:00:00Z');
const IDS: CertificateId[] = ['tuk', 'koki', 'lulu', 'all'];
const read = (name: string) => new Uint8Array(fs.readFileSync(path.join(GOLDEN, name)));

describe('certificate PDF', () => {
  it.each(IDS)('%s: wraps the golden JPEG into the golden PDF, byte for byte', (id) => {
    const pdf = certificatePdf(read(`${id}-ari.jpg`));
    const golden = read(`${id}-ari.pdf`);
    expect(pdf.length).toBe(golden.length);
    expect(Buffer.from(pdf).equals(Buffer.from(golden))).toBe(true);
  });
});

describe('certificate layout', () => {
  it('formats the date the legacy way', () => {
    expect(formatDate(FIXED_DATE)).toBe('22 December 2026');
  });

  it('cleans the name without changing its letters', () => {
    expect(cleanName('  Ari   Kila \t ')).toBe('Ari Kila');
    expect(cleanName('   ')).toBe('');
  });

  it('names the file, heading and picture as the legacy dialog did', () => {
    const label: Record<CertificateId, string> = { tuk: 'Tuk', koki: 'Koki', lulu: 'Lulu', all: 'Cyber Hero' };
    for (const id of IDS) expect(certificateFilename(id)).toBe(`Cyber Islands certificate - ${label[id]}.pdf`);
    const dialog = fs.readFileSync(path.join(GOLDEN, 'tuk-dialog.txt'), 'utf8');
    expect(dialog).toContain(`heading "${certificateHeading('tuk')}"`);
    expect(dialog).toContain(`img "${certificateAlt('')}"`);
    expect(certificateHeading('all')).toBe('You are a Cyber Hero!');
    expect(certificateAlt('Ari')).toBe('Certificate for Ari');
  });

  it('puts one big picture on island certificates and three smaller ones on the Cyber Hero one', () => {
    expect(pictureIds('koki')).toEqual(['koki']);
    expect(pictureIds('all')).toEqual(['tuk', 'koki', 'lulu']);
    expect(pictureRow(1).x(0)).toBe(509.5);
    expect([0, 1, 2].map(pictureRow(3).x)).toEqual([407.5, 525.5, 643.5]);
  });

  it('writes the island wording, and leaves out the name line without a name', () => {
    const text = (id: CertificateId, name: string) =>
      certificateItems(id, name, FIXED_DATE)
        .filter((i): i is TextItem => i.kind === 'text')
        .map((i) => i.text);
    expect(text('tuk', 'Ari')).toEqual([
      'Cyber Islands',
      'Certificate of Achievement',
      'This certificate is proudly awarded to',
      'Ari',
      'for staying safe in online games',
      "at Tuk's gaming reef, learning about",
      'spotting unsafe messages, strong passwords, scams and privacy settings',
      '22 December 2026',
      'Date',
      'Teacher, parent or carer',
    ]);
    expect(text('all', '')).toEqual([
      'Cyber Islands',
      'Cyber Hero Certificate',
      'This certificate is proudly awarded to',
      'for completing all 16 games on the Cyber Islands',
      'on all three islands: safe gaming, spotting tricks, kindness and smart habits',
      '22 December 2026',
      'Date',
      'Teacher, parent or carer',
    ]);
  });
});

/** A 2D context that records what is drawn. Text is measured as 0.6 x size per character. */
function recorder() {
  const calls: string[] = [];
  const state = { font: '', fillStyle: '' };
  const ctx = new Proxy(state as unknown as Record<string, unknown>, {
    get(target, prop: string) {
      if (prop in target) return target[prop];
      if (prop === 'measureText') return (t: string) => ({ width: t.length * 0.6 * parseInt(/(\d+)px/.exec(state.font)![1]) });
      if (prop === 'fillText')
        return (t: string, x: number, y: number) => calls.push(`text ${state.font} ${state.fillStyle} ${x},${y} ${t}`);
      if (prop === 'drawImage') return (_: unknown, ...a: number[]) => calls.push(`image ${a.join(',')}`);
      return () => undefined;
    },
    set(target, prop: string, value) {
      target[prop] = value;
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

describe('certificate painter', () => {
  it('draws pictures and text where the legacy paint() did, shrinking long names', () => {
    const { ctx, calls } = recorder();
    const long = 'Bartholomew-Alexander Kilamanjaro';
    paintCertificate(ctx, { id: 'all', name: long, date: FIXED_DATE, pictures: [{} as CanvasImageSource, null, {} as CanvasImageSource] });
    expect(calls.filter((c) => c.startsWith('image'))).toEqual(['image 407.5,78,118,118', 'image 643.5,78,118,118']);
    // 33 characters at 0.6 x size fit in 900px at 44px (871px) but not at 46px (911px).
    expect(calls).toContain(`text 44px "Titan One","Arial Black",sans-serif #c42f22 584.5,456 ${long}`);
    expect(calls).toContain('text 800 20px Nunito,"Trebuchet MS",sans-serif #0c2a4a 285,652 22 December 2026');
    expect(calls).toContain('text 800 17px Nunito,"Trebuchet MS",sans-serif #0c2a4a 884,686 Teacher, parent or carer');
  });
});
