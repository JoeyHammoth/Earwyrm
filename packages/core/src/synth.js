/** Small audio renderer for previews. Approximates the SN76489; not cycle accurate. */
import { CLOCK, FRAME_HZ } from './trace.js';
export function render(trace, rate = 22050) {
  const per = Math.floor(rate / FRAME_HZ), out = new Float32Array(per * trace.length);
  const phase = [0, 0, 0];
  let lfsr = 0x8000, acc = 0, i = 0;
  const gain = (a) => (a >= 15 ? 0 : 0.22 * 10 ** (-a / 10));
  for (const f of trace) {
    if (f[8]) lfsr = 0x8000;
    const rates = [0x10, 0x20, 0x40];
    const nDiv = (f[6] & 3) === 3 ? Math.max(1, f[4]) : rates[f[6] & 3];
    for (let s = 0; s < per; s++, i++) {
      let v = 0;
      for (let c = 0; c < 3; c++) {
        const hz = CLOCK / (32 * Math.max(1, f[c * 2]));
        phase[c] = (phase[c] + hz / rate) % 1;
        v += (phase[c] < 0.5 ? 1 : -1) * gain(f[c * 2 + 1]);
      }
      acc += CLOCK / (32 * nDiv) / rate;
      while (acc >= 1) {
        const bit = f[6] & 4 ? (lfsr ^ (lfsr >> 3)) & 1 : lfsr & 1;
        lfsr = (lfsr >> 1) | (bit << 15);
        acc -= 1;
      }
      v += (lfsr & 1 ? 1 : -1) * gain(f[7]);
      out[i] = v;
    }
  }
  return out;
}

export function toWav(samples, rate = 22050) {
  const out = new Uint8Array(44 + samples.length * 2), v = new DataView(out.buffer);
  const text = (o, s) => [...s].forEach((c, i) => (out[o + i] = c.charCodeAt(0)));
  text(0, 'RIFF'); v.setUint32(4, out.length - 8, true); text(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  text(36, 'data'); v.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return out;
}
