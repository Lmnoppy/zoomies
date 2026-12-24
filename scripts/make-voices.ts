/**
 * Records every story line as a small audio clip in public/voices (card 023). Run once after
 * changing a story; the game itself never needs any of the tools below, only the clips.
 *
 *   node scripts/make-voices.ts            (all lines)
 *   node scripts/make-voices.ts L02        (just the lines whose clip key starts with L02)
 *   node scripts/make-voices.ts keys       (just the key lessons in level 1, card 026)
 *   node scripts/make-voices.ts tale         (just the narrator's big story, card 034)
 *   node scripts/make-voices.ts talk         (just the big baddies' cutscene lines, card 035)
 *   node scripts/make-voices.ts rescue     (just the friends' rescue lines in stage 3, card 033)
 *
 * Needs, outside this repo (set the paths with env vars if they live elsewhere):
 *  - Piper, the offline speech tool (GPL; used only here, never shipped): VOICE_TOOLS/venv
 *  - the voices, from huggingface.co/rhasspy/piper-voices, in VOICE_TOOLS/voices:
 *      en_GB-alba-medium (Scottish, CC BY 4.0), en_GB-northern_english_male-medium (CC BY-SA 4.0)
 *  - macOS's built-in afconvert, to squeeze each clip into a small .m4a
 * Credits for the voices are in assets/CREDITS.md (A1).
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { lessonLines } from '../src/config/lessons.ts';
import { rescueLines } from '../src/config/rescue.ts';
import { voiceLines, type Speaker } from '../src/config/stories.ts';
import { taleLines } from '../src/config/tale.ts';
import { talkLines } from '../src/config/talks.ts';

const TOOLS = resolve(process.env.VOICE_TOOLS ?? join(import.meta.dirname, '../../zoomies-voice-tools'));
const PYTHON = join(TOOLS, 'venv/bin/python');
const VOICES = join(TOOLS, 'voices');
const OUT = resolve(import.meta.dirname, '../public/voices');

/** Which recorded voice each friend uses, and how slowly it speaks (the game adds pitch on top). */
const RECORD: Record<Speaker, { model: string; lengthScale: number }> = {
  narrator: { model: 'en_GB-alba-medium', lengthScale: 1.1 },
  wisp: { model: 'en_GB-alba-medium', lengthScale: 1.25 },
  morag: { model: 'en_GB-alba-medium', lengthScale: 0.95 },
  dougie: { model: 'en_GB-northern_english_male-medium', lengthScale: 1.15 },
  ember: { model: 'en_GB-alba-medium', lengthScale: 1.2 },
  clover: { model: 'en_GB-alba-medium', lengthScale: 1.05 },
  zog: { model: 'en_GB-northern_english_male-medium', lengthScale: 1.3 },
  captain: { model: 'en_GB-northern_english_male-medium', lengthScale: 1.05 },
  bruno: { model: 'en_GB-northern_english_male-medium', lengthScale: 1 },
  yeti: { model: 'en_GB-northern_english_male-medium', lengthScale: 1.1 },
};

const only = process.argv[2];
mkdirSync(OUT, { recursive: true });
for (const line of [...voiceLines(), ...lessonLines(), ...rescueLines(), ...taleLines(), ...talkLines()]) {
  if (only && !line.key.startsWith(only)) continue;
  const r = RECORD[line.speaker];
  const wav = join(OUT, `${line.key}.wav`);
  const m4a = join(OUT, `${line.key}.m4a`);
  execFileSync(PYTHON, ['-m', 'piper', '--data-dir', VOICES, '-m', r.model, '--length-scale', String(r.lengthScale), '-f', wav, '--', line.text], { stdio: 'inherit' });
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '32000', '-c', '1', wav, m4a], { stdio: 'inherit' });
  rmSync(wav);
  console.log(`${line.key}  (${line.speaker})  ${line.text}`);
}
