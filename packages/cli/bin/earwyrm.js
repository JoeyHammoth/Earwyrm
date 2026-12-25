#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { basename, extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import * as core from '../../core/src/index.js';

const USAGE = `usage: earwyrm <command> <song.wyrm|song.vgm|song.bin> [-o outDir] [--json]
  stats     compare encodings (every candidate is verified)
  compile   write song.vgm, song.bin, song.wav, song.v, song_tb.v and report.json
  verify    <song> --against <other>   compare two register traces`;

try {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    out: { type: 'string', short: 'o', default: 'build' }, against: { type: 'string' },
    json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
  const [command, file] = positionals;
  if (values.help || !command || !file) { console.log(USAGE); process.exit(values.help ? 0 : 2); }
  const load = (p) => p.endsWith('.bin') ? core.decodeContainer(readFileSync(p)).trace
    : p.endsWith('.vgm') ? core.readVgm(readFileSync(p)) : core.parseSong(readFileSync(p, 'utf8'));
  const trace = load(file);

  if (command === 'verify') {
    if (!values.against) throw new Error('verify needs --against <file>');
    const diff = core.firstDifference(trace, load(values.against));
    console.log(diff ? `MISMATCH ${JSON.stringify(diff)}` : `OK ${trace.length} frames match`);
    process.exit(diff ? 1 : 0);
  }
  if (command !== 'stats' && command !== 'compile') throw new Error(`unknown command "${command}"`);

  const result = core.compile(trace);
  const vgm = core.writeVgm(trace);
  const bin = core.encodeContainer(result.winner, trace.length);
  const report = {
    song: basename(file), frames: trace.length, candidates: result.tried, rejected: result.rejected,
    bytes: { vgm: vgm.length, gzipVgm: gzipSync(vgm, { level: 9 }).length,
      bin: bin.length, payload: result.winner.bytes.length,
      ...Object.fromEntries(Object.entries(result.best).map(([k, v]) => [k, v.bytes.length])) },
    winner: { codec: result.winner.codec, ...result.winner.options },
    note: 'bin includes its container header; codec sizes are payload only; decoder size is not included',
  };
  if (command === 'compile') {
    mkdirSync(values.out, { recursive: true });
    const id = basename(file, extname(file)).replace(/[^a-z0-9_]/gi, '_').replace(/^(\d)/, '_$1');
    const write = (name, data) => writeFileSync(join(values.out, name), data);
    write(`${id}.vgm`, vgm);
    write(`${id}.bin`, bin);
    write(`${id}.wav`, core.toWav(core.render(trace)));
    write(`${id}.v`, core.emitVerilog(trace, id));
    write(`${id}_tb.v`, core.emitTestbench(trace, id));
    write(`${id}.report.json`, JSON.stringify(report, null, 2) + '\n');
  }
  if (values.json) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(`${report.song}: ${report.frames} frames, ${report.candidates} candidates, ${report.rejected} rejected`);
    console.table(report.bytes);
    console.log('winner:', JSON.stringify(report.winner), '\n' + report.note);
  }
} catch (error) {
  console.error(`earwyrm: ${error.message}`);
  process.exit(2);
}
