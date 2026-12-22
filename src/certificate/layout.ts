/**
 * The certificate design as data: wording, positions, sizes and colours, in drawing order.
 * Ported from paint() in legacy/site/index.html. Framework-free: no page, React or Next.
 * paint.ts draws these on a canvas.
 */
import { CERTIFICATES, ISLANDS, island, type CertificateId, type IslandId } from '@/content/islands';

/** The design is laid out at A4 landscape in CSS pixels and drawn at 2x (2338 x 1654). */
export const PAGE = { width: 1169, height: 827, scale: 2, centre: 584.5 } as const;

export const FONTS = {
  title: '"Titan One","Arial Black",sans-serif',
  body: 'Nunito,"Trebuchet MS",sans-serif',
} as const;

/** Faces to wait for before drawing, and for how long at most (ms). */
export const FONT_FACES = ['40px "Titan One"', '800 20px Nunito'] as const;
export const FONT_WAIT_MS = 2500;

export const INK = '#0c2a4a';

/**
 * A line of centred text. When `max` is set, the size drops 2px at a time until the
 * text fits in `max` pixels or reaches 14px, as in the legacy `fit()`.
 */
export interface TextItem {
  kind: 'text';
  text: string;
  x: number;
  y: number;
  size: number;
  font: keyof typeof FONTS;
  /** CSS font weight, or '' for the font's own weight */
  weight: '' | '600' | '800';
  colour: string;
  max?: number;
}

export interface RuleItem {
  kind: 'rule';
  x: number;
  y: number;
  width: number;
  height: number;
  colour: string;
}

export type Item = TextItem | RuleItem;

/** Trims the name and squashes runs of spaces. The name is only drawn, never saved or sent. */
export const cleanName = (raw: string) => raw.trim().replace(/\s+/g, ' ');

/** "22 December 2026" */
export const formatDate = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** Character drawings across the top: the island's own, or all three for the Cyber Hero certificate. */
export const pictureIds = (id: CertificateId): IslandId[] => (id === 'all' ? ISLANDS.map((i) => i.id) : [id]);

/** Size of each character drawing and where the row starts. */
export const pictureRow = (count: number) => {
  const size = count > 1 ? 118 : 150;
  return { size, y: 78, x: (i: number) => PAGE.centre - (count * size) / 2 + i * size };
};

export const certificateHeading = (id: CertificateId) => (id === 'all' ? 'You are a Cyber Hero!' : `You finished ${island(id).title}!`);

export const certificateFilename = (id: CertificateId) =>
  `Cyber Islands certificate - ${id === 'all' ? 'Cyber Hero' : island(id).name}.pdf`;

export const certificateAlt = (name: string) => (name ? `Certificate for ${name}` : 'Preview of your certificate without a name');

const line = (
  text: string,
  y: number,
  size: number,
  font: TextItem['font'],
  weight: TextItem['weight'],
  colour: string,
  max: number,
): TextItem => ({
  kind: 'text',
  text,
  x: PAGE.centre,
  y,
  size,
  font,
  weight,
  colour,
  max,
});

/** Text and rules of the certificate, in the order the legacy code drew them. */
export function certificateItems(id: CertificateId, name: string, date: Date): Item[] {
  const { did, skills } = CERTIFICATES[id];
  const items: Item[] = [
    line('Cyber Islands', 262, 26, 'title', '', '#0a6f88', 900),
    line(id === 'all' ? 'Cyber Hero Certificate' : 'Certificate of Achievement', 322, 54, 'title', '', INK, 980),
    line('This certificate is proudly awarded to', 372, 24, 'body', '800', INK, 900),
  ];
  if (name) items.push(line(name, 456, 72, 'title', '', '#c42f22', 900));
  items.push(
    { kind: 'rule', x: 254, y: 480, width: 661, height: 3, colour: INK },
    line('for ' + did, 526, 27, 'body', '800', INK, 960),
    line(id === 'all' ? 'on all three islands: ' + skills : `at ${island(id).title}, learning about`, 562, 21, 'body', '600', INK, 960),
  );
  if (id !== 'all') items.push(line(skills, 590, 21, 'body', '600', INK, 960));
  const fixed = (text: string, x: number, y: number, size: number): TextItem => ({
    kind: 'text',
    text,
    x,
    y,
    size,
    font: 'body',
    weight: '800',
    colour: INK,
  });
  items.push(
    { kind: 'rule', x: 150, y: 662, width: 270, height: 2, colour: INK },
    { kind: 'rule', x: 749, y: 662, width: 270, height: 2, colour: INK },
    fixed(formatDate(date), 285, 652, 20),
    fixed('Date', 285, 686, 17),
    fixed('Teacher, parent or carer', 884, 686, 17),
  );
  return items;
}

/** CSS font shorthand for a text item at a given size, matching the legacy strings. */
export const fontFor = (item: Pick<TextItem, 'font' | 'weight'>, size: number) =>
  `${item.weight ? item.weight + ' ' : ''}${size}px ${FONTS[item.font]}`;
