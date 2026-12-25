import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as core from '../packages/core/src/index.js';

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('../examples/songs/manifest.json', import.meta.url), 'utf8'));

test('benchmark manifest contains licensed tuning and held-out songs', () => {
  assert.equal(manifest.entries.length, 30);
  assert.deepEqual(
    manifest.entries.reduce((counts, entry) => ({ ...counts, [entry.split]: (counts[entry.split] ?? 0) + 1 }), {}),
    { tuning: 20, 'held-out': 10 },
  );
  for (const entry of manifest.entries) {
    assert.ok(entry.id && entry.author && entry.license && entry.source);
    assert.equal(entry.license, 'CC0-1.0');
    const text = readFileSync(resolve(root.pathname, entry.file), 'utf8');
    assert.ok(core.parseSong(text).length > 0, `${entry.id} parses`);
  }
});
