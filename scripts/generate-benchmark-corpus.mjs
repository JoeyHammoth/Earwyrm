import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const songsDir = join(root, 'examples/songs');
const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const modes = [[0, 2, 4, 7, 9], [0, 2, 3, 7, 9], [0, 3, 5, 7, 10], [0, 2, 5, 7, 9]];
const progressions = [[0, 3, 4, 0], [0, 4, 3, 4], [0, 2, 3, 4], [0, 3, 1, 4]];

function random(seed) {
  let state = seed >>> 0;
  return (limit) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state % limit;
  };
}

function pitch(midi) {
  const octave = Math.floor(midi / 12) - 1;
  return `${notes[midi % 12]}${octave}`;
}

function voice(seed, root, scale, progression, kind) {
  const pick = random(seed);
  return Array.from({ length: 16 }, (_, step) => {
    const chord = scale[progression[Math.floor(step / 4)] % scale.length];
    if (kind === 'bass') {
      if (step % 4 === 0) return pitch(root + chord);
      return step % 4 === 2 ? '.' : '-';
    }
    if (kind === 'harmony') {
      if (step % 4 === 0) return pitch(root + 12 + chord);
      return step % 4 === 2 && pick(3) === 0 ? pitch(root + 12 + chord + 3) : '.';
    }
    if (step % 8 === 7) return '-';
    if (step % 4 === 3 && pick(3) !== 0) return '.';
    const degree = (progression[Math.floor(step / 4)] + [0, 2, 1, 3][step % 4] + (step > 7 ? 1 : 0)) % scale.length;
    return pitch(root + 12 + scale[degree]);
  }).join(' ');
}

function drums(seed) {
  const pick = random(seed);
  return Array.from({ length: 16 }, (_, step) => {
    if (step % 8 === 0) return 'k';
    if (step % 8 === 4) return 's';
    if (step % 2 === 1 || pick(7) === 0) return 'h';
    return '.';
  }).join(' ');
}

function makeSong(id, seed, split) {
  const pick = random(seed);
  const root = 48 + pick(12);
  const scale = modes[pick(modes.length)];
  const progression = progressions[pick(progressions.length)];
  const speed = 3 + pick(6);
  const pattern = (name, patternSeed, offset) => {
    const adjusted = progression.map((degree, index) => (degree + offset + index) % scale.length);
    return [
      `pattern ${name} a ${voice(patternSeed, root, scale, adjusted, 'melody')}`,
      `pattern ${name} b ${voice(patternSeed + 1, root, scale, adjusted, 'bass')}`,
      `pattern ${name} c ${voice(patternSeed + 2, root, scale, adjusted, 'harmony')}`,
      `pattern ${name} drums ${drums(patternSeed + 3)}`,
    ];
  };
  const text = [
    `# ${id} - deterministic synthetic benchmark fixture; seed ${seed}; CC0-1.0; ${split}`,
    `speed ${speed}`,
    ...pattern('A', seed, 0),
    ...pattern('B', seed + 17, 1),
    'order A A B A B',
    '',
  ].join('\n');
  return text;
}

const entries = [
  ['clockwork', 'clockwork.wyrm', 'tuning'],
  ['first_light', 'first_light.wyrm', 'tuning'],
  ['lantern', 'lantern.wyrm', 'held-out'],
].map(([id, file, split]) => ({
  id, file: `examples/songs/${file}`, author: 'Earwyrm project',
  license: 'CC0-1.0', split, source: 'Original Earwyrm example; see the file header.',
}));

for (let index = 1; index <= 27; index++) {
  const id = `synthetic-${String(index).padStart(2, '0')}`;
  const split = index <= 18 ? 'tuning' : 'held-out';
  const seed = split === 'tuning' ? 1000 + index * 17 : 100000 + index * 31;
  const file = `${id}.wyrm`;
  const target = join(songsDir, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, makeSong(id, seed, split));
  entries.push({
    id, file: `examples/songs/${file}`, author: 'Earwyrm synthetic corpus generator',
    license: 'CC0-1.0', split, synthetic: true,
    source: `scripts/generate-benchmark-corpus.mjs (seed ${seed})`,
  });
}

writeFileSync(join(songsDir, 'manifest.json'), `${JSON.stringify({
  version: 1,
  note: 'Synthetic fixtures are deterministic compression inputs, not representative real-world songs.',
  entries,
}, null, 2)}\n`);
console.log(`Generated ${entries.length} manifest entries (20 tuning, 10 held-out).`);
