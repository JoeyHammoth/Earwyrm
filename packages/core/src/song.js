/** Text song format (.wyrm). See docs/reference/song-format.md */
import { silentFrame, CLOCK } from './trace.js';

const NAMES = { C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11 };
export const MAX_FRAMES = 36000; // 10 minutes at 60 Hz
const DRUMS = { k:6, s:5, h:4 };

export function noteToDivider(note) {
  const m = /^([A-G]#?)([1-7])$/.exec(note);
  if (!m) throw new Error(`bad note "${note}"`);
  const midi = NAMES[m[1]] + (Number(m[2]) + 1) * 12;
  const hz = 440 * 2 ** ((midi - 69) / 12);
  const n = Math.round(CLOCK / (32 * hz));
  if (n < 1 || n > 1023) throw new Error(`note ${note} is outside the chip range`);
  return n;
}

export function parseSong(text) {
  let speed = 8;
  const patterns = {}, order = [];
  for (const [i, raw] of text.split('\n').entries()) {
    const line = raw.replace(/(^|\s)#.*$/, '').trim();
    if (!line) continue;
    const [head, ...rest] = line.split(/\s+/);
    const fail = (msg) => { throw new Error(`line ${i + 1}: ${msg}`); };
    if (head === 'speed') {
      speed = Number(rest[0]);
      if (!Number.isInteger(speed) || speed < 1 || speed > 64) fail('speed must be 1..64');
    } else if (head === 'pattern') {
      const [name, voice, ...steps] = rest;
      if (!['a','b','c','drums'].includes(voice)) fail('voice must be a, b, c or drums');
      (patterns[name] ??= {})[voice] = steps;
    } else if (head === 'order') order.push(...rest);
    else fail(`unknown directive "${head}"`);
  }
  if (!order.length) throw new Error('song has no "order" line');

  const frames = [];
  const voices = { a:0, b:2, c:4 };
  const state = silentFrame();
  for (const name of order) {
    const pat = Object.hasOwn(patterns, name) ? patterns[name] : null;
    if (!pat) throw new Error(`unknown pattern "${name}"`);
    const len = Math.max(...Object.values(pat).map((s) => s.length));
    for (let step = 0; step < len; step++) {
      for (let t = 0; t < speed; t++) {
        if (frames.length >= MAX_FRAMES) throw new Error('song is longer than 10 minutes');
        const f = Int32Array.from(state);
        f[8] = 0;
        for (const [voice, reg] of Object.entries(voices)) {
          const s = pat[voice]?.[step] ?? '-';
          if (s === '.') f[reg + 1] = 15;
          else if (s !== '-') {
            if (t === 0) { f[reg] = noteToDivider(s); f[reg + 1] = 2; }
          } else if (f[reg + 1] < 15 && t === 0) f[reg + 1] = Math.min(15, f[reg + 1] + 1);
        }
        const d = pat.drums?.[step];
        if (t === 0 && d && Object.hasOwn(DRUMS, d)) { f[6] = DRUMS[d]; f[7] = 3; f[8] = 1; }
        else if (f[7] < 15) f[7] = Math.min(15, f[7] + 3);
        state.set(f);
        frames.push(f);
      }
    }
  }
  return frames;
}
