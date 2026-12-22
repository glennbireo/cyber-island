/**
 * Wraps a certificate JPEG in a one-page A4 landscape PDF, by hand, with no library.
 * A byte-for-byte port of the legacy builder in legacy/site/index.html: the output must
 * match the Phase 1 golden PDFs exactly (tests/unit/certificate.test.ts).
 */

/** Pixel size of the certificate JPEG (A4 landscape at about 200 dpi). */
export const CERT_WIDTH = 2338;
export const CERT_HEIGHT = 1654;

export function certificatePdf(jpeg: Uint8Array): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;

  const put = (data: string | Uint8Array) => {
    const bytes = typeof data === 'string' ? enc.encode(data) : data;
    parts.push(bytes);
    length += bytes.length;
  };
  const obj = (n: number, data: string | (string | Uint8Array)[]) => {
    offsets[n] = length;
    put(`${n} 0 obj\n`);
    ([] as (string | Uint8Array)[]).concat(data).forEach(put);
    put('\nendobj\n');
  };

  const draw = 'q 841.89 0 0 595.28 0 0 cm /Im Do Q';
  put('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 841.89 595.28]/Resources<</XObject<</Im 4 0 R>>>>/Contents 5 0 R>>');
  obj(4, [
    `<</Type/XObject/Subtype/Image/Width ${CERT_WIDTH}/Height ${CERT_HEIGHT}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>\nstream\n`,
    jpeg,
    '\nendstream',
  ]);
  obj(5, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);

  const xref = length;
  put(
    'xref\n0 6\n0000000000 65535 f \n' +
      [1, 2, 3, 4, 5].map((n) => String(offsets[n]).padStart(10, '0') + ' 00000 n \n').join('') +
      `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`,
  );

  const out = new Uint8Array(length);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
