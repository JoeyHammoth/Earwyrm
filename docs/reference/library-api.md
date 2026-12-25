# Library API

**Status: working.** Not yet published to npm; import from the repository.

```js
import { parseSong, compile, writeVgm, readVgm, firstDifference, emitVerilog }
  from './packages/core/src/index.js';

const trace = parseSong(songText);
const { winner, best, tried, rejected } = compile(trace);
```

| Function | Returns |
| --- | --- |
| `parseSong(text)` | Trace; throws with a line number |
| `readVgm(bytes)`, `writeVgm(trace)` | Trace; `Uint8Array` |
| `compile(trace)` | Winner and best per codec |
| `encodeContainer(candidate, frameCount)` | Self-describing `.bin` bytes |
| `decodeContainer(bytes)` | `{ codec, options, trace }`; validates the header and frame count |
| `firstDifference(a, b)` | `null` or `{frame, field, expected, actual}` |
| `emitVerilog(trace, name)`, `emitTestbench(trace, name)` | Verilog source |
| `render(trace, rate)`, `toWav(samples, rate)` | Preview audio |

A trace is an array of `Int32Array(9)` in the order given by `FIELD_NAMES`. The API may change
during 0.x.
