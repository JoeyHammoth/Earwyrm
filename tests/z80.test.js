import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Compiler, Zat } from 'zat';
import * as core from '../packages/core/src/index.js';

const INPUT = 0x4000;
const MAX_STEPS = 5_000_000;
const deltaSource = fileURLToPath(new URL('../packages/core/src/z80/delta.asm', import.meta.url));
const lzSource = fileURLToPath(new URL('../packages/core/src/z80/lz.asm', import.meta.url));
const compiler = new Compiler();
const deltaProgram = compiler.compileFile(deltaSource);
const lzProgram = compiler.compileFile(lzSource);
const deltaCodeBytes = deltaProgram.symbols.delta_data_start;
const lzCodeBytes = lzProgram.symbols.lz_code_end - lzProgram.symbols.lz_code_start;
const songsDir = new URL('../examples/songs/', import.meta.url);
const songs = readdirSync(songsDir).filter((name) => name.endsWith('.wyrm'))
  .map((name) => [name, core.parseSong(readFileSync(new URL(name, songsDir), 'utf8'))]);

function emulator(program, bytes, length = bytes.length) {
  const zat = new Zat();
  zat.loadProg(program);
  zat.load(bytes, INPUT);
  zat.defaultCallSp = 0xfffe;
  zat.z80.regs.hl = INPUT;
  zat.z80.regs.bc = length;
  const output = [];
  const bufferWrites = [];
  zat.onIoWrite = (port, value) => {
    if ((port & 0xff) === 0) output.push(value);
  };
  zat.onMemWrite = (address) => {
    if (address >= 0x8000 && address < 0xc000) bufferWrites.push(address);
    return false;
  };
  return { zat, output, bufferWrites };
}

function decodeTrace(bytes) {
  assert.equal(bytes.length % 12, 0);
  const trace = [];
  for (let i = 0; i < bytes.length; i += 12) {
    const u16 = (offset) => bytes[i + offset] | (bytes[i + offset + 1] << 8);
    trace.push(Int32Array.from([
      u16(0), bytes[i + 2], u16(3), bytes[i + 5], u16(6), bytes[i + 8],
      bytes[i + 9], bytes[i + 10], bytes[i + 11],
    ]));
  }
  return trace;
}

function runTraceDecoder(program, entry, bytes) {
  const { zat, output } = emulator(program, bytes);
  const result = zat.call(entry, { steps: MAX_STEPS });
  assert.equal(zat.z80.regs.a, 0);
  return { trace: decodeTrace(output), instructions: result.instructions };
}

for (const [name, trace] of songs) test(`Z80 delta decoder exactly matches ${name}`, () => {
  const result = runTraceDecoder(deltaProgram, 'decode_delta', core.delta.encode(trace));
  assert.equal(core.firstDifference(trace, result.trace), null);
});

for (const [name, trace] of songs) test(`Z80 LZ-delta decoder exactly matches ${name}`, () => {
  const encoded = core.lz.encode(trace, { base: 'delta' });
  const result = runTraceDecoder(lzProgram, 'decode_lz_delta', encoded);
  assert.equal(core.firstDifference(trace, result.trace), null);
});

test(`Z80 decoders: delta ${deltaCodeBytes} code bytes; LZ layer ${lzCodeBytes} code bytes`, () => {
  const codeBytes = (program) => program.lines
    .filter((line) => !line.data)
    .reduce((size, line) => size + line.length, 0);
  assert.equal(codeBytes(deltaProgram), deltaCodeBytes);
  assert.equal(codeBytes(lzProgram), deltaCodeBytes + lzCodeBytes);
  assert.equal(lzProgram.data.length, lzProgram.symbols.lz_data_end);
});

test('Z80 LZ decoder expands each base codec and reproduces the trace', () => {
  const cases = [
    [songs[0][1], { base: 'raw' }],
    [songs[1][1], { base: 'delta' }],
    [songs[2][1], { base: 'blocks', split: 'channel', size: 16 }],
  ];
  for (const [trace, options] of cases) {
    const encoded = core.lz.encode(trace, options);
    const { zat, output } = emulator(lzProgram, encoded);
    zat.call('decode_lz', { steps: MAX_STEPS });
    assert.equal(zat.z80.regs.a, 0);
    assert.deepEqual(output, []);

    const baseId = zat.memory[zat.symbols.lz_base];
    const payloadLength = zat.memory[zat.symbols.lz_length] |
      (zat.memory[zat.symbols.lz_length + 1] << 8);
    const payload = Uint8Array.from(zat.memory.subarray(zat.symbols.lz_buffer, zat.symbols.lz_buffer + payloadLength));
    const base = core.CODECS.find((codec) => codec.name === options.base);
    assert.equal(baseId, core.CODECS.indexOf(base));
    assert.deepEqual(payload, base.encode(trace, options));
    assert.equal(core.firstDifference(trace, base.decode(payload, options)), null);

    if (options.base === 'raw' || options.base === 'delta') {
      zat.z80.regs.hl = zat.symbols.lz_buffer;
      zat.z80.regs.bc = payloadLength;
      zat.call(options.base === 'raw' ? 'decode_raw' : 'decode_delta', { steps: MAX_STEPS });
      assert.equal(zat.z80.regs.a, 0);
      assert.equal(core.firstDifference(trace, decodeTrace(output)), null);
    }

  }
});

test('Z80 delta decoder rejects truncation and frame counts over its bound', () => {
  for (const bytes of [
    Uint8Array.of(1),
    Uint8Array.of(1, 0, 0),
    Uint8Array.of(1, 0, 0, 0),
    Uint8Array.of(1, 0, 0, 1, 1),
    Uint8Array.of(1, 0, 0, 0, 2),
    Uint8Array.of(1, 4, 0),
  ]) {
    const { zat, output } = emulator(deltaProgram, bytes);
    zat.call('decode_delta', { steps: MAX_STEPS });
    assert.equal(zat.z80.regs.a, 1, `accepted malformed delta bytes: ${bytes.join(',')}`);
    assert.ok(output.length <= 12 * 1024);
  }
  const { zat } = emulator(deltaProgram, Uint8Array.of(0), 0x4001);
  zat.call('decode_delta', { steps: MAX_STEPS });
  assert.equal(zat.z80.regs.a, 1);
});

test('Z80 LZ decoder rejects truncated, invalid, and oversized streams', () => {
  const invalid = [
    Uint8Array.of(0, 0x7f, 1),
    Uint8Array.of(1, 0x80, 0, 0),
    Uint8Array.of(1, 0x80, 1, 0),
  ];
  for (const bytes of invalid) {
    const { zat } = emulator(lzProgram, bytes);
    zat.call('decode_lz', { steps: MAX_STEPS });
    assert.equal(zat.z80.regs.a, 1);
  }

  const expanding = [1, 127, ...Array(128).fill(0)];
  for (let i = 0; i < 126; i++) expanding.push(255, 128, 0);
  const { zat, bufferWrites } = emulator(lzProgram, Uint8Array.from(expanding));
  zat.call('decode_lz', { steps: MAX_STEPS });
  assert.equal(zat.z80.regs.a, 1);
  assert.equal(bufferWrites.length, zat.symbols.lz_buffer_end - zat.symbols.lz_buffer);
  assert.ok(bufferWrites.every((address) => address < zat.symbols.lz_buffer_end));

  const { zat: tooLarge } = emulator(lzProgram, Uint8Array.of(1), 0x4001);
  tooLarge.call('decode_lz', { steps: MAX_STEPS });
  assert.equal(tooLarge.z80.regs.a, 1);
});
