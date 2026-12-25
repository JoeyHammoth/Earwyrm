# Hardware

**Status: working in simulation and synthesis. Not tested on a physical board.**

## Design
`emitVerilog(trace, name)` produces one module:

- a ROM holding the delta stream;
- a small state machine that reads one event per frame;
- output ports mirroring the chip registers, plus `valid` and `done`.

Pulse `tick` once per frame with at least 32 clock cycles between pulses.

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Publish: tick, still waiting
  Idle --> Mask: tick, event due
  Mask --> Values: two mask bytes
  Values --> Publish: fields loaded, next wait read
  Publish --> Idle: valid pulse
```

## Verification
`tests/core.test.js` simulates the module in Icarus Verilog for every example song and compares each
printed frame with the source trace. This is simulation of the given songs, not a formal proof.

## Synthesis results (Yosys 0.33, `synth_ice40`)
| Song | SB_LUT4 | Flip-flops |
| --- | --- | --- |
| clockwork | 1467 | 110 |
| first_light | 1252 | 110 |
| lantern | 475 | 107 |

These are synthesis counts only; place-and-route and timing have not been run. The ROM is read
asynchronously, so it becomes lookup tables instead of block RAM.

## Next steps
1. Synchronous ROM so it maps to block RAM; report logic and memory separately.
2. Run `nextpnr-ice40` for timing.
3. Add the sound stage (tone counters, noise register, mixer, PWM), checked against an open core such
   as this [SN76489 implementation](https://github.com/rejunity/tt05-psg-sn76489) after checking its licence.
4. High-level synthesis experiment: write the decoder in C, build with
   [Bambu](https://github.com/ferrandi/PandA-bambu), compare area with the hand-written emitter.
5. Board bring-up, if a board is available. Fabricating silicon costs money and is out of scope.
