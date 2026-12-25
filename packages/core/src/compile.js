import { firstDifference } from './trace.js';
import { CODECS } from './codecs.js';

/** Try every codec variant. Only candidates that reproduce the trace exactly are accepted.
 *  Cost is data bytes only; decoder size is not yet counted (see docs/project/roadmap.md). */
export function compile(trace) {
  const results = [];
  let rejected = 0;
  for (const codec of CODECS) {
    for (const options of codec.variants) {
      let bytes;
      try {
        bytes = codec.encode(trace, options);
        if (firstDifference(trace, codec.decode(bytes))) { rejected++; continue; }
      } catch { rejected++; continue; }
      results.push({ codec: codec.name, options, bytes });
    }
  }
  results.sort((a, b) => a.bytes.length - b.bytes.length);
  if (!results.length) throw new Error('no codec reproduced the trace');
  const best = {};
  for (const r of results) best[r.codec] ??= r;
  return { winner: results[0], best, tried: results.length + rejected, rejected };
}
