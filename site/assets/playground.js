import * as core from '../core/index.js';
const $ = (id) => document.getElementById(id);
let trace = null, result = null, audio = null, source = null;

const say = (text, kind = '') => { $('status').textContent = text; $('status').className = `status ${kind}`; };
const setReady = (ready) => ['play', 'tamper', 'dl-vgm', 'dl-v'].forEach((id) => ($(id).disabled = !ready));

function drawRoll() {
  const c = $('roll'), g = c.getContext('2d'), css = getComputedStyle(document.documentElement);
  c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio;
  const w = c.width / trace.length;
  ['--a', '--b', '--c'].forEach((token, ch) => {
    g.fillStyle = css.getPropertyValue(token);
    trace.forEach((f, x) => {
      const att = f[ch * 2 + 1];
      if (att === 15) return;
      const pitch = Math.log2(core.CLOCK / 32 / Math.max(1, f[ch * 2]) / 100) / 5;
      g.globalAlpha = 1 - att / 18;
      g.fillRect(x * w, c.height * (0.82 - pitch * 0.8), Math.ceil(w), 3 * devicePixelRatio);
    });
  });
  g.fillStyle = css.getPropertyValue('--n');
  trace.forEach((f, x) => { if (f[7] < 15) { g.globalAlpha = 1 - f[7] / 16; g.fillRect(x * w, c.height * 0.9, Math.ceil(w), c.height * 0.07); } });
  g.globalAlpha = 1;
}

function drawMeters() {
  const rows = Object.entries(result.best).map(([k, v]) => [k, v.bytes.length]).sort((a, b) => b[1] - a[1]);
  const max = rows[0][1];
  $('meters').replaceChildren(...rows.map(([name, n]) => {
    const row = document.createElement('div');
    row.className = `meter${name === result.winner.codec ? ' win' : ''}`;
    const bar = document.createElement('i'); bar.style.width = `${(100 * n) / max}%`;
    const label = document.createElement('span'); label.textContent = name;
    const size = document.createElement('span'); size.textContent = `${n} B`;
    row.append(label, bar, size);
    return row;
  }));
}

function stop() { source?.stop(); source = null; $('play').textContent = 'Play'; }

function compile() {
  stop(); setReady(false);
  try {
    trace = core.parseSong($('editor').value);
    result = core.compile(trace);
    drawRoll(); drawMeters(); setReady(true);
    say(`${result.tried} candidates tried, ${result.rejected} rejected. Winner: ${result.winner.codec}, ${result.winner.bytes.length} bytes, all ${trace.length} frames match.`, 'ok');
  } catch (e) { $('meters').replaceChildren(); say(e.message, 'bad'); }
}

$('compile').onclick = compile;
$('play').onclick = async () => {
  if (source) return stop();
  audio ??= new AudioContext();
  await audio.resume();
  const samples = core.render(trace);
  const buffer = audio.createBuffer(1, samples.length, 22050);
  buffer.copyToChannel(samples, 0);
  source = audio.createBufferSource();
  source.buffer = buffer; source.connect(audio.destination);
  source.onended = () => { source = null; $('play').textContent = 'Play'; };
  source.start(); $('play').textContent = 'Stop';
};
$('tamper').onclick = () => {
  const bytes = Uint8Array.from(result.winner.bytes);
  const at = 3 + Math.floor(Math.random() * (bytes.length - 3));
  bytes[at] ^= 1;
  const codec = core.CODECS.find((c) => c.name === result.winner.codec);
  try {
    const diff = core.firstDifference(trace, codec.decode(bytes));
    say(diff ? `Flipped one bit at byte ${at}. Rejected: frame ${diff.frame}, ${diff.field} should be ${diff.expected}, got ${diff.actual}.`
             : `Flipped one bit at byte ${at}. The output is unchanged, so this bit does not affect playback.`, diff ? 'bad' : 'ok');
  } catch (e) { say(`Flipped one bit at byte ${at}. Rejected by the decoder: ${e.message}.`, 'bad'); }
};
function download(name, data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data])); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$('dl-vgm').onclick = () => download('song.vgm', core.writeVgm(trace));
$('dl-v').onclick = () => download('song.v', core.emitVerilog(trace));
$('preset').onchange = async () => {
  try { $('editor').value = await (await fetch(`examples/${$('preset').value}.wyrm`)).text(); compile(); }
  catch { say('Could not load the example.', 'bad'); }
};
$('preset').onchange();
