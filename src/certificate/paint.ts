/**
 * Draws the certificate on a canvas and turns it into a JPEG and a PDF.
 * The shapes and drawing order are ported from paint() in legacy/site/index.html; the
 * wording and positions come from layout.ts. Pixel parity is checked by the e2e
 * certificate goldens (tests/e2e/certificates.spec.ts) once the dialog is built.
 */
import { svgDocument } from '@/art/symbols';
import { CERTIFICATES, type CertificateId, type IslandId } from '@/content/islands';
import { FONT_FACES, FONT_WAIT_MS, PAGE, certificateItems, fontFor, pictureIds, pictureRow, type TextItem } from './layout';
import { CERT_HEIGHT, CERT_WIDTH, certificatePdf } from './pdf';

/** Waits for the certificate fonts, but never longer than FONT_WAIT_MS each. */
export const waitForFonts = (fonts: FontFaceSet = document.fonts) =>
  Promise.all(
    FONT_FACES.map((f) => Promise.race([fonts.load(f).catch(() => 0), new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS))])),
  );

/** Loads a character drawing as an image, or null if it fails (it is then left out). */
export const loadPicture = (id: IslandId) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = 'data:image/svg+xml,' + encodeURIComponent(svgDocument(id, 600));
  });

export interface PaintInput {
  id: CertificateId;
  /** Already cleaned with cleanName(). Empty draws the preview without a name. */
  name: string;
  date: Date;
  /** One per pictureIds(id), in order; null ones are skipped. */
  pictures: (CanvasImageSource | null)[];
}

type Ctx = CanvasRenderingContext2D;

/** The legacy fit(): shrink 2px at a time until the text fits or the size reaches 14px. */
function drawText(x: Ctx, item: TextItem) {
  x.fillStyle = item.colour;
  x.textAlign = 'center';
  if (item.max === undefined) {
    x.font = fontFor(item, item.size);
  } else {
    let size = item.size;
    do {
      x.font = fontFor(item, size);
      size -= 2;
    } while (x.measureText(item.text).width > item.max && size > 14);
  }
  x.fillText(item.text, item.x, item.y);
}

/** Draws the whole certificate on a 2D context that is CERT_WIDTH x CERT_HEIGHT. */
export function paintCertificate(x: Ctx, { id, name, date, pictures }: PaintInput) {
  const { width: W, height: H, centre } = PAGE;
  x.scale(PAGE.scale, PAGE.scale);

  const box = (a: number, b: number, w: number, h: number, r: number, fill: string) => {
    x.beginPath();
    x.roundRect(a, b, w, h, r);
    x.fillStyle = fill;
    x.fill();
  };

  // Sea and wave
  x.fillStyle = '#0fb3d1';
  x.fillRect(0, 0, W, H);
  x.fillStyle = '#0aa0c4';
  x.beginPath();
  x.moveTo(0, 300);
  for (let i = 0; i <= W; i += 10) x.lineTo(i, 300 + 22 * Math.sin(i / 95));
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.fill();

  // Card and dashed border
  box(38, 38, 1093, 751, 34, '#fff');
  x.setLineDash([16, 10]);
  x.lineWidth = 5;
  x.strokeStyle = '#ff5c4d';
  x.beginPath();
  x.roundRect(56, 56, 1057, 715, 24);
  x.stroke();
  x.setLineDash([]);

  // Coloured hill along the bottom
  x.save();
  x.beginPath();
  x.roundRect(58, 58, 1053, 711, 22);
  x.clip();
  x.fillStyle = CERTIFICATES[id].colour;
  x.beginPath();
  x.moveTo(58, 700);
  x.quadraticCurveTo(300, 640, 584, 694);
  x.quadraticCurveTo(860, 740, 1111, 672);
  x.lineTo(1111, 770);
  x.lineTo(58, 770);
  x.fill();
  x.restore();

  // Characters
  const row = pictureRow(pictureIds(id).length);
  pictures.forEach((p, i) => {
    if (p) x.drawImage(p, row.x(i), row.y, row.size, row.size);
  });

  // Wording, name line and signature lines
  for (const item of certificateItems(id, name, date)) {
    if (item.kind === 'rule') {
      x.fillStyle = item.colour;
      x.fillRect(item.x, item.y, item.width, item.height);
    } else drawText(x, item);
  }

  // Rosette seal with a star
  x.save();
  x.translate(centre, 664);
  x.fillStyle = '#ff5c4d';
  x.beginPath();
  for (let i = 0; i < 32; i++) {
    const r = i % 2 ? 46 : 54,
      a = (i * Math.PI) / 16;
    x.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  x.fill();
  x.fillStyle = '#ffd23f';
  x.beginPath();
  x.arc(0, 0, 37, 0, 7);
  x.fill();
  x.fillStyle = '#fff';
  x.strokeStyle = '#0c2a4a';
  x.lineWidth = 3;
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 11 : 25,
      a = (i * Math.PI) / 5 - Math.PI / 2;
    x.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  x.closePath();
  x.fill();
  x.stroke();
  x.restore();
}

export interface Certificate {
  /** data:image/jpeg URL for the preview picture */
  url: string;
  /** The PDF, only when there is a name */
  pdf: Blob | null;
}

/** Waits for fonts and pictures, draws, and returns the JPEG preview and (with a name) the PDF. */
export async function makeCertificate(id: CertificateId, name: string, date = new Date()): Promise<Certificate> {
  await waitForFonts();
  const pictures = await Promise.all(pictureIds(id).map(loadPicture));
  const canvas = document.createElement('canvas');
  canvas.width = CERT_WIDTH;
  canvas.height = CERT_HEIGHT;
  paintCertificate(canvas.getContext('2d')!, { id, name, date, pictures });
  const url = canvas.toDataURL('image/jpeg', 0.92);
  if (!name) return { url, pdf: null };
  const jpeg = Uint8Array.from(atob(url.split(',')[1]), (c) => c.charCodeAt(0));
  return { url, pdf: new Blob([certificatePdf(jpeg) as BlobPart], { type: 'application/pdf' }) };
}
