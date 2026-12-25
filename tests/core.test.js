import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as core from '../packages/core/src/index.js';

const dir = new URL('../examples/songs/', import.meta.url);
const songs = readdirSync(dir).filter((f) => f.endsWith('.wyrm'))
  .map((f) => [f.slice(0, -5), core.parseSong(readFileSync(new URL(f, dir), 'utf8'))]);
const hasIverilog = (() => { try { execFileSync('iverilog', ['-V'], { stdio: 'ignore' }); return true; } catch { return false; } })();

// deterministic pseudo-random traces to exercise every codec
function randomTrace(seed, n) {
  let x = seed;
  const rnd = (m) => (x = (Math.imul(x, 1103515245) + 12345) >>> 0) % m;
  const state = core.silentFrame();
  return Array.from({ length: n }, () => {
    state[8] = 0;
    for (let i = 0; i < 9; i++) if (rnd(6) === 0) state[i] = rnd(1 << core.WIDTH[i]);
    return Int32Array.from(state);
  });
}

for (const codec of core.CODECS) test(`${codec.name}: round trip on random traces`, () => {
  for (const n of [1, 7, 64, 257, 600]) {
    const trace = randomTrace(n * 7 + 1, n);
    for (const options of codec.variants)
      assert.equal(core.firstDifference(trace, codec.decode(codec.encode(trace, options))), null, `${n} ${JSON.stringify(options)}`);
  }
});

test('verifier reports the first differing register', () => {
  const [, trace] = songs[0];
  const copy = trace.map((f) => Int32Array.from(f));
  copy[5][1] ^= 1;
  assert.deepEqual(core.firstDifference(trace, copy), { frame: 5, field: 'att0', expected: trace[5][1], actual: copy[5][1] });
});

test('VGM round trip preserves every frame', () => {
  for (const [name, trace] of songs) {
    const back = core.readVgm(core.writeVgm(trace));
    back[0][8] = trace[0][8]; // writing the initial noise mode always resets the LFSR
    assert.equal(core.firstDifference(trace, back), null, name);
  }
});

test('VGZ decompression is bounded and ignores GD3 metadata', async () => {
  const [, trace] = songs[0];
  const vgm = core.writeVgm(trace);
  const metadata = Uint8Array.of(0x47, 0x64, 0x33, 0x20, 0, 1, 0, 0, 0, 0, 0, 0);
  const withMetadata = new Uint8Array(vgm.length + metadata.length);
  withMetadata.set(vgm);
  withMetadata.set(metadata, vgm.length);
  const view = new DataView(withMetadata.buffer);
  view.setUint32(4, withMetadata.length - 4, true);
  view.setUint32(0x14, vgm.length - 0x14, true);

  const decoded = await core.readVgz(gzipSync(withMetadata));
  decoded.trace[0][8] = trace[0][8];
  assert.equal(core.firstDifference(trace, decoded.trace), null);
  assert.equal(decoded.loopFrame, null);
  await assert.rejects(core.readVgz(gzipSync(new Uint8Array(core.MAX_VGM_SIZE + 1))), /decompressed VGM exceeds/);
});

test('VGM loop frame survives read and write', () => {
  const [, trace] = songs[0];
  const loopFrame = 30;
  const document = core.readVgmDocument(core.writeVgm(trace, { loopFrame }));
  document.trace[0][8] = trace[0][8];
  assert.equal(core.firstDifference(trace, document.trace), null);
  assert.equal(document.loopFrame, loopFrame);
  assert.throws(() => core.writeVgm(trace, { loopFrame: trace.length }), /loop frame/);
});

test('self-describing container decodes the codec and trace without a report', () => {
  const [, trace] = songs[0];
  const options = { split: 'channel', size: 16 };
  const candidate = { codec: 'blocks', options, bytes: core.blocks.encode(trace, options) };
  const container = core.encodeContainer(candidate, trace.length);
  const decoded = core.decodeContainer(container);

  assert.equal(decoded.codec, candidate.codec);
  assert.deepEqual(decoded.options, options);
  assert.equal(core.firstDifference(trace, decoded.trace), null);
});

test('container rejects malformed, truncated, and unsupported headers', () => {
  const [, trace] = songs[0];
  const candidate = { codec: 'raw', options: {}, bytes: core.raw.encode(trace) };
  const container = core.encodeContainer(candidate, trace.length);
  const corrupt = (mutate) => {
    const bytes = container.slice();
    mutate(bytes, new DataView(bytes.buffer));
    return bytes;
  };

  assert.throws(() => core.decodeContainer(container.slice(0, 15)), /truncated/);
  assert.throws(() => core.decodeContainer(corrupt((bytes) => { bytes[0] = 0; })), /magic/);
  assert.throws(() => core.decodeContainer(corrupt((_, view) => view.setUint16(4, 2, true))), /version/);
  assert.throws(() => core.decodeContainer(corrupt((bytes) => { bytes[6] = 255; })), /codec id/);
  assert.throws(() => core.decodeContainer(corrupt((bytes) => { bytes[16] = 255; })), /parameters/);
  assert.throws(() => core.decodeContainer(container.slice(0, -1)), /length/);
  assert.throws(() => core.decodeContainer(corrupt((_, view) => view.setUint32(8, (1 << 21) + 1, true))), /payload too large/);
  assert.throws(() => core.decodeContainer(corrupt((_, view) => view.setUint32(12, core.MAX_FRAMES + 1, true))), /frame count/);
  assert.throws(() => core.decodeContainer(corrupt((_, view) => view.setUint32(12, trace.length + 1, true))), /frame count/);
});

test('truncated input is rejected, not mis-decoded', () => {
  const [, trace] = songs[0];
  assert.throws(() => core.delta.decode(core.delta.encode(trace).slice(0, 4))); // cut inside an event
  assert.throws(() => core.readVgm(new Uint8Array(10)));
});

for (const [name, trace] of songs) test(`${name}: generated Verilog matches the trace`, { skip: !hasIverilog }, () => {
  const tmp = mkdtempSync(join(tmpdir(), 'wyrm-'));
  writeFileSync(join(tmp, 'song.v'), core.emitVerilog(trace));
  writeFileSync(join(tmp, 'tb.v'), core.emitTestbench(trace));
  execFileSync('iverilog', ['-g2012', '-o', join(tmp, 'sim'), join(tmp, 'song.v'), join(tmp, 'tb.v')]);
  const lines = execFileSync('vvp', [join(tmp, 'sim')], { maxBuffer: 1 << 26 }).toString().trim().split('\n');
  const actual = lines.slice(0, trace.length).map((l) => Int32Array.from(l.split(' ').map(Number)));
  assert.equal(core.firstDifference(trace, actual), null);
});
