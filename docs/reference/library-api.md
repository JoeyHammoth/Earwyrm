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
| `readVgm(bytes)` | Trace |
| `readVgmDocument(bytes)` | `{ trace, loopFrame }` |
| `readVgz(bytes)` | Promise of `{ trace, loopFrame }`; gzip expansion is limited to 16 MiB |
| `writeVgm(trace, { loopFrame })` | `Uint8Array`; preserves an optional loop frame |
| `compile(trace)` | Winner and best per codec |
| `encodeContainer(candidate, frameCount)` | Self-describing `.bin` bytes |
| `decodeContainer(bytes)` | `{ codec, options, trace }`; validates the header and frame count |
| `firstDifference(a, b)` | `null` or `{frame, field, expected, actual}` |
| `emitVerilog(trace, name)`, `emitTestbench(trace, name)` | Verilog source |
| `render(trace, rate)`, `toWav(samples, rate)` | Preview audio |

A trace is an array of `Int32Array(9)` in the order given by `FIELD_NAMES`. The API may change
during 0.x.
