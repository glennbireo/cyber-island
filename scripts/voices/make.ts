// Makes the voice files that are missing, and removes the ones no longer said.
// Everything runs on this computer. The first run downloads the voice model (326 MB).
//   cd scripts/voices && npm install && npm run make
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { KokoroTTS } from 'kokoro-js';
import { CAST, clips } from './list';

const OUT = resolve(__dirname, '../../public/voice/en');
const only = process.argv[2]; // part of a sentence: makes just those again

/** Cuts the silence at both ends and brings every clip to the same loudness. */
function tidy(audio: Float32Array, rate: number) {
  const step = Math.round(rate / 100);
  const level: number[] = [];
  for (let i = 0; i + step <= audio.length; i += step) {
    let sum = 0;
    for (let j = i; j < i + step; j++) sum += audio[j] ** 2;
    level.push(Math.sqrt(sum / step));
  }
  const loudest = Math.max(...level);
  const heard = (l: number) => l > loudest * 0.02;
  const from = Math.max(0, level.findIndex(heard) - 4) * step;
  const to = Math.min(audio.length, (level.findLastIndex(heard) + 9) * step);
  const voiced = level.filter((l) => l > loudest * 0.15);
  const rms = Math.sqrt(voiced.reduce((a, l) => a + l * l, 0) / voiced.length);
  const cut = audio.slice(from, to);
  const gain = 0.12 / rms;
  // tanh keeps the loudest peaks from clipping
  for (let i = 0; i < cut.length; i++) {
    const x = cut[i] * gain;
    cut[i] = Math.abs(x) < 0.6 ? x : Math.sign(x) * (0.6 + 0.35 * Math.tanh((Math.abs(x) - 0.6) / 0.35));
  }
  const fade = Math.min(step, cut.length >> 1);
  for (let i = 0; i < fade; i++) {
    cut[i] *= i / fade;
    cut[cut.length - 1 - i] *= i / fade;
  }
  return cut;
}

const encode = (audio: Float32Array, rate: number, file: string) =>
  new Promise<void>((done, fail) => {
    const args = `-hide_banner -loglevel error -y -f f32le -ar ${rate} -ac 1 -i pipe:0 -map_metadata -1 -c:a libmp3lame -b:a 32k`.split(
      ' ',
    );
    const p = spawn(ffmpeg as unknown as string, [...args, file], { stdio: ['pipe', 'inherit', 'inherit'] });
    p.on('error', fail).on('exit', (code) => (code ? fail(new Error(`ffmpeg ${code}: ${file}`)) : done()));
    p.stdin.end(Buffer.from(audio.buffer, audio.byteOffset, audio.byteLength));
  });

async function main() {
  const all = clips();
  const todo = all.filter((c) => (only ? c.text.includes(only) : !existsSync(join(OUT, c.file))));
  console.log(`${all.length} sentences, ${todo.length} to make`);
  if (todo.length) {
    const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });
    const began = Date.now();
    let seconds = 0;
    for (const [i, c] of todo.entries()) {
      const { voice, speed } = CAST[c.who];
      const { audio, sampling_rate } = await tts.generate(c.say, { voice: voice as 'bm_george', speed });
      const file = join(OUT, c.file);
      mkdirSync(dirname(file), { recursive: true });
      const clip = tidy(audio, sampling_rate);
      await encode(clip, sampling_rate, file);
      seconds += clip.length / sampling_rate;
      if (i % 25 === 24) console.log(`${i + 1} made, ${Math.round(seconds)} s of speech in ${Math.round((Date.now() - began) / 1000)} s`);
    }
  }
  const wanted = new Set(all.map((c) => c.file));
  for (const who of Object.keys(CAST))
    for (const f of existsSync(join(OUT, who)) ? readdirSync(join(OUT, who)) : [])
      if (f.endsWith('.mp3') && !wanted.has(`${who}/${f}`)) rmSync(join(OUT, who, f));
  console.log('done');
}

void main().catch((e) => {
  console.error(e);
  process.exit(1);
});
