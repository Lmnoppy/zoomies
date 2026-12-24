/**
 * Makes story clips with ElevenLabs, for this Mac only. The clips go in voices-elevenlabs/, which git
 * ignores. ElevenLabs approved them on condition they are not shared publicly, so they must never go on
 * GitHub, in public/ or in a build: those keep the standard Piper clips from make-voices.ts.
 *
 *   node scripts/make-elevenlabs-voices.ts find male     (list Scottish voices to choose from; free)
 *   node scripts/make-elevenlabs-voices.ts make L04-0    (record lines whose clip key starts with L04-0)
 *   node scripts/make-elevenlabs-voices.ts make all      (record every line)
 *
 * The key is read from .env.local (ELEVENLABS_API_KEY=...), also ignored by git. Never put it in src/.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Speaker } from '../src/config/stories.ts';

const ROOT = resolve(import.meta.dirname, '..');
// The key, and the family's own hero names (heroNames.ts), which must be in place before the stories load.
const envFile = join(ROOT, '.env.local');
if (existsSync(envFile)) process.loadEnvFile(envFile);
Object.assign(globalThis, { __HERO_ENV__: process.env });
const { lessonLines } = await import('../src/config/lessons.ts');
const { rescueLines } = await import('../src/config/rescue.ts');
const { voiceLines } = await import('../src/config/stories.ts');
const { taleLines } = await import('../src/config/tale.ts');
const { talkLines } = await import('../src/config/talks.ts');
const { VOICE_STYLE } = await import('../src/config/voiceStyle.ts');
const OUT = join(ROOT, 'voices-elevenlabs');
const API = 'https://api.elevenlabs.io/v1';
const MODEL = 'eleven_v4';
const RATE = 24000;
/** Average level every clip is brought to (of 32767), close to the standard clips so music doesn't drown it. */
const LOUDNESS = 4000;

/** The library voice for each speaker (adult voices only). Chosen by the developer. */
const CAST: Record<Speaker, { voiceId: string; stability: number }> = {
  narrator: { voiceId: 'JoYo65swyP8hH6fVMeTO', stability: 0.5 }, // Old Wizard
  wisp: { voiceId: 'eh9GHWIaYsZB3Alk8wrY', stability: 0.5 }, // Alba Mac
  morag: { voiceId: 'r3jX8PdCqoCV8ddsyMEg', stability: 0.5 }, // Iona
  ember: { voiceId: 'ZfF6sWTRbMG1GrWpYwR9', stability: 0.5 }, // Dee
  dougie: { voiceId: 'ZW2iR8xltP21BKVP7eHH', stability: 0.5 }, // Leven
  zog: { voiceId: '4CYjTRGWz7CuLeT8ERKF', stability: 0.5 }, // Jamie
  clover: { voiceId: 'h8eW5xfRUGVJrZhAFxqK', stability: 0.5 }, // Isla
  captain: { voiceId: 'PPzYpIqttlTYA83688JI', stability: 0.5 }, // Pirate Marshal
  bruno: { voiceId: 'eVKQybPTL0poBPxBa8L6', stability: 0.5 }, // Pete
  yeti: { voiceId: 'YIn3yKpQSeXNJMF5CIuj', stability: 0.5 }, // Paisley
};

const KEY = process.env.ELEVENLABS_API_KEY?.trim();
if (!KEY) throw new Error('No key yet: paste it into .env.local after ELEVENLABS_API_KEY=');

async function call(path: string, body?: object): Promise<Response> {
  const res = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'xi-api-key': KEY!, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ElevenLabs said ${res.status}: ${(await res.text()).slice(0, 400)}`);
  return res;
}

interface LibraryVoice {
  voice_id: string;
  name: string;
  age: string;
  descriptive: string;
  use_case: string;
  rate?: number | null;
  notice_period?: number | null;
  live_moderation_enabled: boolean;
  description?: string | null;
  preview_url?: string | null;
}

async function find(gender: string): Promise<void> {
  const q = new URLSearchParams({ page_size: '100', language: 'en', accent: 'scottish', gender, sort: 'usage_character_count_1y' });
  const { voices } = (await (await call(`/shared-voices?${q}`)).json()) as { voices: LibraryVoice[] };
  for (const v of voices) {
    console.log(`${v.voice_id}  ${v.name}  [${v.age}, ${v.descriptive}, ${v.use_case}, rate ${v.rate ?? 1}, notice ${v.notice_period ?? 'none'}${v.live_moderation_enabled ? ', moderated' : ''}]`);
    console.log(`    ${(v.description ?? '').slice(0, 200)}\n    ${v.preview_url ?? ''}`);
  }
  console.log(`${voices.length} voices`);
}

/** Rounds off the loudest peaks gently instead of chopping them, so nothing crackles. */
function soften(v: number): number {
  const knee = 20000;
  const room = 32000 - knee;
  const a = Math.abs(v);
  return Math.round(Math.sign(v) * (a <= knee ? a : knee + room * Math.tanh((a - knee) / room)));
}

/** Speech as a mono WAV, with every voice brought to about the same loudness (some are much quieter). */
function levelledWav(pcm: Buffer, rate: number): Buffer {
  const n = pcm.length >> 1;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    sum += pcm.readInt16LE(i * 2) ** 2;
  }
  const gain = LOUDNESS / Math.sqrt(sum / n || 1);
  const wav = Buffer.alloc(44 + n * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + n * 2, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // plain PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) wav.writeInt16LE(soften(pcm.readInt16LE(i * 2) * gain), 44 + i * 2);
  return wav;
}

async function make(only: string): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  // Throws unless git really ignores the folder, so a clip can't slip into a commit.
  execFileSync('git', ['check-ignore', '-q', join(OUT, 'x.m4a')], { cwd: ROOT });
  const queue: { key: string; speaker: Speaker; text: string; mood?: string }[] = [...voiceLines(), ...lessonLines(), ...rescueLines(), ...taleLines(), ...talkLines()].filter((l) => only === 'all' || l.key.startsWith(only));
  let count = 0;
  const worker = async (): Promise<void> => {
    for (let line = queue.shift(); line; line = queue.shift()) {
      const { voiceId, stability } = CAST[line.speaker];
      const res = await call(`/text-to-speech/${voiceId}?output_format=pcm_${RATE}`, { text: line.mood ? `[${line.mood}] ${line.text}` : line.text, model_id: MODEL, voice_settings: { stability } });
      const wav = join(OUT, `${line.key}.wav`);
      // The game plays each speaker faster or slower (for the standard voices); undo that here, so it comes out as recorded.
      writeFileSync(wav, levelledWav(Buffer.from(await res.arrayBuffer()), Math.round(RATE / VOICE_STYLE[line.speaker].rate)));
      execFileSync('afconvert', ['-f', 'm4af', '-d', `aac@${RATE}`, '-b', '64000', '-c', '1', wav, join(OUT, `${line.key}.m4a`)], { stdio: 'inherit' });
      rmSync(wav);
      count++;
      console.log(`${line.key}  (${line.speaker})  ${line.text}`);
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]); // four at a time, within the plan's limit
  console.log(`${count} clips made`);
}

const [command, arg] = process.argv.slice(2);
if (command === 'find' && arg) await find(arg);
else if (command === 'make' && arg) await make(arg);
else console.log('Use: find male | find female | make <clip key start> | make all');
