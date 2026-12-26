// Listens to every voice file with a speech recogniser (Whisper, on this computer) and lists the
// ones it hears differently from their words. A difference is a reason to listen, not proof of a
// mistake: made-up names and single words are hard for it too.
//   npm run check            all files
//   npm run check -- 0/3     the first of three equal parts
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { pipeline } from '@huggingface/transformers';
import { clips } from './list';

const OUT = resolve(__dirname, '../../public/voice/en');
const [part, parts] = (process.argv[2] ?? '0/1').split('/').map(Number);

const NUMBERS =
  'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(
    ' ',
  );
const plain = (t: string) =>
  t
    .toLowerCase()
    .replace(/(\d),(\d{3})/g, '$1$2')
    .replace(/10000/g, 'ten thousand')
    .replace(/1000/g, 'a thousand')
    .replace(/2016/g, 'twenty sixteen')
    .replace(/\b77\b/g, 'seventy seven')
    .replace(/12345|5550142/g, (n) => [...n].map((d) => NUMBERS[Number(d)]).join(' '))
    .replace(/\d+/g, (n) => NUMBERS[Number(n)] ?? n)
    .replace(/[^a-z0-9]/g, '');

/** How many letters differ, as a share of the longer text */
function difference(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length] / Math.max(1, a.length, b.length);
}

async function main() {
  const listen = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-base.en', { dtype: 'q8', device: 'cpu' });
  const mine = clips().filter((_, i) => i % parts === part);
  let odd = 0;
  for (const c of mine) {
    const file = join(OUT, c.file);
    if (!existsSync(file)) {
      console.log(`MISSING  ${c.who}  ${c.text}`);
      continue;
    }
    const { stdout } = spawnSync(
      ffmpeg as unknown as string,
      ['-loglevel', 'error', '-i', file, '-f', 'f32le', '-ar', '16000', '-ac', '1', 'pipe:1'],
      {
        maxBuffer: 1 << 26,
      },
    );
    const audio = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.byteLength));
    const { text } = (await listen(audio)) as { text: string };
    const d = difference(plain(c.say), plain(text));
    const seconds = audio.length / 16000;
    const pace = seconds / c.say.length; // very long for its words means a stretched or broken clip
    if (d > 0.15 || pace > 0.2 || seconds < 0.25) {
      odd++;
      console.log(`${Math.round(d * 100)}%  ${seconds.toFixed(1)}s  ${c.who}  "${c.say}"  heard:${text}  (${c.file})`);
    }
  }
  console.log(`${mine.length} checked, ${odd} to listen to`);
}

void main();
