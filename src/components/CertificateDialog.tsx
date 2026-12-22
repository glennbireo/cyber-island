'use client';
// The certificate dialog, as in legacy/site/index.html: a name box, a live preview and
// "Save as PDF". The name lives only in this component's memory. It is drawn on the
// certificate and never saved or sent (CLAUDE.md).
import { useEffect, useRef, useState } from 'react';
import type { CertificateId } from '@/content/islands';
import { certificateAlt, certificateFilename, certificateHeading, cleanName } from '@/certificate/layout';
import { makeCertificate } from '@/certificate/paint';
import { certClosed, useApp } from '@/state/app';

export function CertificateDialog() {
  const cert = useApp((s) => s.cert);
  const dialog = useRef<HTMLDialogElement>(null);
  // kept between openings, as the legacy name box was
  const [name, setName] = useState('');

  // opening (also when Cyber Hero opens straight after an island certificate closes)
  useEffect(() => {
    const d = dialog.current!;
    if (!cert) {
      if (d.open) d.close();
      return;
    }
    if (!d.open) d.showModal();
    d.querySelector<HTMLInputElement>('#nm')?.focus();
  }, [cert]);

  useEffect(() => {
    const d = dialog.current!;
    d.addEventListener('close', certClosed);
    return () => d.removeEventListener('close', certClosed);
  }, []);

  return (
    <dialog id="cd" aria-labelledby="ct" ref={dialog}>
      {cert && <Certificate key={cert.n} id={cert.id} name={name} setName={setName} />}
    </dialog>
  );
}

interface Drawn {
  url: string;
  alt: string;
  pdf: Blob | null;
  /** the name as typed when this was drawn */
  typed: string;
}

/** One opening of the dialog: everything but the name starts again, as legacy did on open. */
function Certificate(p: { id: CertificateId; name: string; setName: (n: string) => void }) {
  const { id, name } = p;
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const [status, setStatus] = useState('');
  const first = useRef(true);

  // the legacy paint(): straight away on opening, then 250 ms after typing stops.
  // Only the newest drawing is shown.
  useEffect(() => {
    let live = true;
    const delay = first.current ? 0 : 250;
    first.current = false;
    const t = setTimeout(async () => {
      const nm = cleanName(name);
      const made = await makeCertificate(id, nm);
      if (live) setDrawn({ url: made.url, alt: certificateAlt(nm), pdf: made.pdf, typed: name });
    }, delay);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [id, name]);

  // "Save as PDF" waits until the drawing matches what is typed
  const pdf = drawn && drawn.typed === name ? drawn.pdf : null;

  const save = () => {
    if (!pdf) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(pdf);
    a.download = certificateFilename(id);
    a.click();
    setStatus('Your PDF is in your downloads. Open it to print.');
  };

  return (
    <>
      <h2 id="ct">{certificateHeading(id)}</h2>
      <div>
        <label htmlFor="nm">What name should go on your certificate?</label>
        <input
          id="nm"
          maxLength={28}
          autoComplete="off"
          spellCheck={false}
          placeholder="First name or nickname"
          value={name}
          onChange={(e) => p.setName(e.target.value)}
        />
      </div>
      <small>
        Your name stays on this screen. It isn&apos;t saved or sent. Don&apos;t post your certificate online if it shows your real name.
      </small>
      {/* eslint-disable-next-line @next/next/no-img-element -- a canvas drawing as a data: URL, not a static image */}
      <img id="ci" alt={drawn?.alt ?? 'Preview of your certificate'} src={drawn?.url} />
      <p id="cs" role="status">
        {status}
      </p>
      <div className="row">
        <button id="cp" disabled={!pdf} onClick={save}>
          Save as PDF
        </button>
        <button id="cx" onClick={(e) => e.currentTarget.closest('dialog')!.close()}>
          Close
        </button>
      </div>
    </>
  );
}
