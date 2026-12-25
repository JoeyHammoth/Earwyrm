import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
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
