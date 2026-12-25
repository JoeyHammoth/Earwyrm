// Static site build: copies site/, the core library, example media and renders docs/*.md
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { marked } from 'marked';
import * as core from '../packages/core/src/index.js';

const out = 'dist';
rmSync(out, { recursive: true, force: true });
cpSync('site', out, { recursive: true });
cpSync('packages/core/src', join(out, 'core'), { recursive: true });
cpSync('examples/songs', join(out, 'examples'), { recursive: true });

// Browser libraries are served from our own origin; no CDN.
for (const file of ['three.module.js', 'three.core.js'])
  cpSync(`node_modules/three/build/${file}`, join(out, 'vendor', 'three', file));
cpSync('node_modules/mermaid/dist/mermaid.esm.min.mjs', join(out, 'vendor', 'mermaid', 'mermaid.esm.min.mjs'));
cpSync('node_modules/mermaid/dist/chunks', join(out, 'vendor', 'mermaid', 'chunks'), { recursive: true, filter: (f) => !f.endsWith('.map') && !f.endsWith('.d.ts') });

const COLORS = ['#0f9d78', '#d6456c', '#3b73d9'];
for (const file of readdirSync('examples/songs')) {
  if (!file.endsWith('.wyrm')) continue;
  const id = file.slice(0, -5);
  const trace = core.parseSong(readFileSync(join('examples/songs', file), 'utf8'));
  writeFileSync(join(out, 'examples', `${id}.wav`), core.toWav(core.render(trace)));
  let marks = '';
  trace.forEach((f, x) => COLORS.forEach((color, ch) => {
    if (f[ch * 2 + 1] < 15) marks += `<rect x="${x}" y="${(f[ch * 2] / 6).toFixed(0)}" width="1" height="4" fill="${color}"/>`;
  }));
  writeFileSync(join(out, 'examples', `${id}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${trace.length} 180" preserveAspectRatio="none" role="img" aria-label="Notes of ${id} over time">${marks}</svg>`);
}

const shell = (title, root, body) => {
  const diagrams = body.includes('language-mermaid');
  const csp = diagrams
    ? "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:"
    : "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>${title} · Earwyrm</title><link rel="stylesheet" href="${root}assets/style.css"></head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><strong>EARWYRM</strong><a href="${root}index.html">Home</a><a href="${root}playground.html">Playground</a><a href="${root}examples.html">Examples</a><a href="${root}docs/README.html">Docs</a></header>
<main id="main">${body}</main>${diagrams ? `<script type="module" src="${root}assets/diagrams.js"></script>` : ''}</body></html>`;
};

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.md') ? [join(dir, e.name)] : []);
}
for (const file of walk('docs')) {
  // Docs are trusted, reviewed repository content. The CSP above blocks inline script.
  const md = readFileSync(file, 'utf8');
  const html = marked.parse(md).replace(/href="(?!https?:)([^"#]+)\.md(#[^"]*)?"/g, 'href="$1.html$2"');
  const target = join(out, file.replace(/\.md$/, '.html'));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, shell(md.match(/^# (.+)$/m)?.[1] ?? 'Docs', '../'.repeat(relative('.', dirname(file)).split('/').length), html));
}
console.log(`site written to ${out}/`);
