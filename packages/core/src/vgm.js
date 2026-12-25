/** Minimal VGM (SN76489 only) writer and reader. */
import { silentFrame, CLOCK, FRAME_HZ, FIELDS } from './trace.js';
import { MAX_FRAMES } from './song.js';

const SAMPLES_PER_FRAME = 44100 / FRAME_HZ; // 735
export const MAX_VGM_SIZE = 16 * 1024 * 1024;

export function writeVgm(trace, { loopFrame = null } = {}) {
  if (loopFrame !== null && (!Number.isInteger(loopFrame) || loopFrame < 0 || loopFrame >= trace.length)) {
    throw new Error('invalid VGM loop frame');
  }
  const body = [];
  let prev = null;
  let loopOffset = null;
  for (let frame = 0; frame < trace.length; frame++) {
    const f = trace[frame];
    if (frame === loopFrame) loopOffset = body.length;
    for (let ch = 0; ch < 3; ch++) {
      const t = f[ch * 2], a = f[ch * 2 + 1];
      if (!prev || prev[ch * 2] !== t) body.push(0x50, 0x80 | (ch << 5) | (t & 15), 0x50, (t >> 4) & 63);
      if (!prev || prev[ch * 2 + 1] !== a) body.push(0x50, 0x90 | (ch << 5) | a);
    }
    if (!prev || f[8] || prev[6] !== f[6]) body.push(0x50, 0xe0 | f[6]);
    if (!prev || prev[7] !== f[7]) body.push(0x50, 0xf0 | f[7]);
    body.push(0x62); // wait 1/60 s
    prev = f;
  }
  body.push(0x66);
  const out = new Uint8Array(0x40 + body.length);
  const view = new DataView(out.buffer);
  out.set([0x56, 0x67, 0x6d, 0x20]);
  view.setUint32(0x04, out.length - 4, true);
  view.setUint32(0x08, 0x150, true);
  view.setUint32(0x0c, CLOCK, true);
  view.setUint32(0x18, trace.length * SAMPLES_PER_FRAME, true);
  if (loopOffset !== null) {
    view.setUint32(0x1c, 0x40 + loopOffset - 0x1c, true);
    view.setUint32(0x20, (trace.length - loopFrame) * SAMPLES_PER_FRAME, true);
  }
  view.setUint32(0x24, FRAME_HZ, true);
  view.setUint16(0x28, 0x0009, true);
  view.setUint8(0x2a, 16);
  view.setUint32(0x34, 0x0c, true);
  out.set(body, 0x40);
  return out;
}

/** Note: the first noise write of writeVgm sets noiseReset on frame 0 when read back. */
export function readVgm(bytes) {
  return readVgmDocument(bytes).trace;
}

export function readVgmDocument(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('VGM input must be a Uint8Array');
  if (bytes.length > MAX_VGM_SIZE) throw new Error(`VGM exceeds ${MAX_VGM_SIZE} bytes`);
  if (bytes.length < 0x40 || String.fromCharCode(...bytes.slice(0, 4)) !== 'Vgm ')
    throw new Error('not an uncompressed VGM file');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const version = view.getUint32(0x08, true);
  const rel = version >= 0x150 ? view.getUint32(0x34, true) : 0;
  const dataStart = rel ? 0x34 + rel : 0x40;
  if (dataStart < 0x40 || dataStart > bytes.length) throw new Error('invalid VGM data offset');
  const loopRel = version >= 0x150 ? view.getUint32(0x1c, true) : 0;
  const loopOffset = loopRel ? 0x1c + loopRel : null;
  if (loopOffset !== null && (loopOffset < dataStart || loopOffset >= bytes.length)) {
    throw new Error('invalid VGM loop offset');
  }
  let p = dataStart;
  const state = silentFrame(), frames = [];
  let latched = 0, pending = 0, ended = false, loopFrame = null;
  const need = (n) => { if (p + n > bytes.length) throw new Error('truncated VGM'); };
  const wait = (samples) => {
    pending += samples;
    while (pending >= SAMPLES_PER_FRAME) {
      if (frames.length >= MAX_FRAMES) throw new Error('VGM longer than 10 minutes');
      frames.push(Int32Array.from(state));
      state[8] = 0;
      pending -= SAMPLES_PER_FRAME;
    }
  };
  while (p < bytes.length && !ended) {
    if (p === loopOffset) loopFrame = frames.length;
    const op = bytes[p++];
    if (op === 0x50) {
      need(1);
      const d = bytes[p++];
      if (d & 0x80) latched = (d >> 4) & 7;
      if (latched === 6) { state[6] = d & 7; state[8] = 1; }
      else if (latched & 1) state[latched === 7 ? 7 : latched] = d & 15;
      else state[latched] = d & 0x80 ? (state[latched] & 0x3f0) | (d & 15) : (state[latched] & 15) | ((d & 63) << 4);
    } else if (op === 0x4f) { need(1); p++; }
    else if (op === 0x61) { need(2); wait(bytes[p] | (bytes[p + 1] << 8)); p += 2; }
    else if (op === 0x62) wait(735);
    else if (op === 0x63) wait(882);
    else if ((op & 0xf0) === 0x70) wait((op & 15) + 1);
    else if (op === 0x66) ended = true;
    else throw new Error(`unsupported VGM command 0x${op.toString(16)}`);
  }
  if (!frames.length || frames[0].length !== FIELDS) throw new Error('VGM contains no full frame');
  if (loopOffset !== null && (loopFrame === null || loopFrame >= frames.length)) {
    throw new Error('VGM loop offset is not a frame command');
  }
  return { trace: frames, loopFrame };
}

export async function readVgz(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('VGZ input must be a Uint8Array');
  if (bytes.length > MAX_VGM_SIZE) throw new Error(`VGZ exceeds ${MAX_VGM_SIZE} bytes`);
  if (bytes.length < 2 || bytes[0] !== 0x1f || bytes[1] !== 0x8b) {
    throw new Error('not a gzip-compressed VGM file');
  }
  if (typeof DecompressionStream !== 'function' || typeof Blob !== 'function') {
    throw new Error('gzip decompression is unavailable in this runtime');
  }

  const reader = new Blob([bytes]).stream()
    .pipeThrough(new DecompressionStream('gzip'))
    .getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_VGM_SIZE) {
        await reader.cancel();
        throw new Error(`decompressed VGM exceeds ${MAX_VGM_SIZE} bytes`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const data = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return readVgmDocument(data);
}
