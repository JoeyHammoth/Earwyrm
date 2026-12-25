/** Candidate encodings. Each has encode(trace, opts) -> Uint8Array and decode(bytes) -> trace. */
import { FIELDS, silentFrame } from './trace.js';
import { MAX_FRAMES } from './song.js';

const u16 = (a, v) => a.push(v & 255, v >> 8);

function reader(bytes) {
  let p = 0;
  const u8 = () => { if (p >= bytes.length) throw new Error('truncated data'); return bytes[p++]; };
  return { u8, u16: () => u8() | (u8() << 8), done: () => p === bytes.length };
}
const checkCount = (n) => { if (n > MAX_FRAMES) throw new Error('frame count too large'); return n; };

/* raw: 12 bytes per frame */
export const raw = {
  name: 'raw',
  variants: [{}],
  encode(trace) {
    const out = []; u16(out, trace.length);
    for (const f of trace) for (let i = 0; i < FIELDS; i++) (i === 0 || i === 2 || i === 4) ? u16(out, f[i]) : out.push(f[i]);
    return Uint8Array.from(out);
  },
  decode(bytes) {
    const r = reader(bytes), n = checkCount(r.u16()), out = [];
    for (let k = 0; k < n; k++) {
      const f = new Int32Array(FIELDS);
      for (let i = 0; i < FIELDS; i++) f[i] = (i === 0 || i === 2 || i === 4) ? r.u16() : r.u8();
      out.push(f);
    }
    return out;
  },
};

/* delta: [wait][mask][changed values]; noiseReset is the mask bit 8 */
export const delta = {
  name: 'delta',
  variants: [{}],
  encode(trace) {
    const out = []; u16(out, trace.length);
    let prev = silentFrame(), wait = 0;
    for (const f of trace) {
      let mask = 0;
      for (let i = 0; i < 8; i++) if (f[i] !== prev[i]) mask |= 1 << i;
      if (f[8]) mask |= 1 << 8;
      if (mask || wait === 255) {
        out.push(wait); u16(out, mask);
        for (let i = 0; i < 8; i++) if (mask & (1 << i)) (i === 0 || i === 2 || i === 4) ? u16(out, f[i]) : out.push(f[i]);
        wait = 0;
      } else wait++;
      prev = f;
    }
    return Uint8Array.from(out);
  },
  decode(bytes) {
    const r = reader(bytes), n = checkCount(r.u16()), out = [];
    const state = silentFrame();
    let wait = r.done() ? Infinity : r.u8();
    while (out.length < n) {
      state[8] = 0;
      if (wait === 0) {
        const mask = r.u16();
        for (let i = 0; i < 8; i++) if (mask & (1 << i)) state[i] = (i === 0 || i === 2 || i === 4) ? r.u16() : r.u8();
        state[8] = (mask >> 8) & 1;
        wait = r.done() ? Infinity : r.u8();
      } else wait--;
      out.push(Int32Array.from(state));
    }
    return out;
  },
};

/* blocks: cut each stream into fixed blocks, store each unique block once, then an index list */
const STREAMS = { joint: [[0,1,2,3,4,5,6,7,8]], channel: [[0,1],[2,3],[4,5],[6,7,8]], field: [[0],[1],[2],[3],[4],[5],[6],[7],[8]] };
const SPLITS = Object.keys(STREAMS);
export const BLOCK_SIZES = [4, 8, 16, 24, 32, 48, 64, 96, 128, 192];

function rle(cells) {
  const out = [];
  for (let i = 0; i < cells.length; ) {
    let run = 1;
    while (i + run < cells.length && run < 255 && cells[i + run].every((v, k) => v === cells[i][k])) run++;
    out.push([run, cells[i]]);
    i += run;
  }
  return out;
}

export const blocks = {
  name: 'blocks',
  variants: SPLITS.flatMap((split) => BLOCK_SIZES.map((size) => ({ split, size }))),
  encode(trace, { split, size }) {
    const out = []; u16(out, trace.length);
    out.push(SPLITS.indexOf(split), size);
    for (const fields of STREAMS[split]) {
      const dict = new Map(), index = [];
      for (let start = 0; start < trace.length; start += size) {
        const cells = trace.slice(start, start + size).map((f) => fields.map((i) => f[i]));
        const bytes = [];
        for (const [run, cell] of rle(cells)) {
          bytes.push(run);
          fields.forEach((i, k) => (i === 0 || i === 2 || i === 4) ? u16(bytes, cell[k]) : bytes.push(cell[k]));
        }
        const key = bytes.join(',');
        if (!dict.has(key)) dict.set(key, { id: dict.size, bytes });
        index.push(dict.get(key).id);
      }
      u16(out, dict.size);
      for (const { bytes } of dict.values()) out.push(...bytes);
      for (const id of index) dict.size > 255 ? u16(out, id) : out.push(id);
    }
    return Uint8Array.from(out);
  },
  decode(bytes) {
    const r = reader(bytes), n = checkCount(r.u16());
    const split = SPLITS[r.u8()], size = r.u8();
    if (!split || !size) throw new Error('bad header');
    const out = Array.from({ length: n }, () => new Int32Array(FIELDS));
    const count = Math.ceil(n / size);
    for (const fields of STREAMS[split]) {
      const dictSize = r.u16(), dict = [];
      for (let d = 0; d < dictSize; d++) {
        // every block but possibly the last is full; the final short block has its own length
        const cells = [];
        const limit = size;
        while (cells.length < limit) {
          const run = r.u8();
          if (!run) throw new Error('empty run');
          const cell = fields.map((i) => (i === 0 || i === 2 || i === 4) ? r.u16() : r.u8());
          for (let k = 0; k < run; k++) cells.push(cell);
          if (d === dictSize - 1 && n % size && cells.length === n % size) break;
        }
        dict.push(cells);
      }
      for (let b = 0; b < count; b++) {
        const cells = dict[dictSize > 255 ? r.u16() : r.u8()];
        const len = Math.min(size, n - b * size);
        if (!cells || cells.length < len) throw new Error('bad block reference');
        for (let k = 0; k < len; k++) fields.forEach((i, j) => (out[b * size + k][i] = cells[k][j]));
      }
    }
    return out;
  },
};

/* lz: byte-level back-references over another encoding. Tokens: 0..127 = (n+1) literals;
 * 128..255 = copy (n-128+3) bytes from `offset` (u16) back. */
function lzPack(src) {
  const out = [], lit = [];
  const flush = () => { while (lit.length) { const run = lit.splice(0, 128); out.push(run.length - 1, ...run); } };
  for (let i = 0; i < src.length; ) {
    let len = 0, off = 0;
    for (let j = Math.max(0, i - 65535); j < i; j++) {
      let k = 0;
      while (k < 130 && i + k < src.length && src[j + k] === src[i + k]) k++;
      if (k > len) { len = k; off = i - j; if (k === 130) break; }
    }
    if (len >= 4) { flush(); out.push(128 + len - 3); u16(out, off); i += len; }
    else lit.push(src[i++]);
  }
  flush();
  return out;
}
const MAX_BYTES = 1 << 21;
function lzUnpack(r) {
  const out = [];
  while (!r.done()) {
    const t = r.u8();
    if (t < 128) for (let k = 0; k <= t; k++) out.push(r.u8());
    else {
      const off = r.u16();
      if (!off || off > out.length) throw new Error('bad back-reference');
      for (let k = 0; k < t - 125; k++) out.push(out[out.length - off]);
    }
    if (out.length > MAX_BYTES) throw new Error('output too large');
  }
  return Uint8Array.from(out);
}

const BASES = { raw, delta, blocks };
export const lz = {
  name: 'lz',
  variants: [{ base: 'raw' }, { base: 'delta' },
    ...SPLITS.flatMap((split) => [16, 32, 64].map((size) => ({ base: 'blocks', split, size })))],
  encode(trace, { base, ...options }) {
    return Uint8Array.from([Object.keys(BASES).indexOf(base), ...lzPack(BASES[base].encode(trace, options))]);
  },
  decode(bytes) {
    const r = reader(bytes), base = Object.values(BASES)[r.u8()];
    if (!base) throw new Error('bad header');
    return base.decode(lzUnpack(r));
  },
};

export const CODECS = [raw, delta, blocks, lz];
