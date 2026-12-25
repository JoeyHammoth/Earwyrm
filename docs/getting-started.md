# Getting started

**Status: working.** You need Node 22.14 or later. Icarus Verilog and Yosys are optional.

## 1. Write a song
Save as `riff.wyrm`:

```text
speed 8
pattern A a E4 - G4 - B4 - . -
pattern A b C3 - - - G3 - - -
pattern A drums k . h . s . h .
order A A A A
```

## 2. Compile it
```bash
node packages/cli/bin/earwyrm.js compile riff.wyrm -o build
```

## 3. Check it
```bash
node packages/cli/bin/earwyrm.js verify riff.wyrm --against build/riff.vgm
```

## 4. Simulate and synthesize
```bash
iverilog -g2012 -o build/sim build/riff.v build/riff_tb.v && vvp build/sim | head
yosys -p "read_verilog build/riff.v; synth_ice40 -top riff; stat"
```
Each simulation line holds one frame: `tone0 att0 tone1 att1 tone2 att2 noise att3 noiseReset`.

## Use cases
| Who | Goal | Path |
| --- | --- | --- |
| Homebrew game developer | Choose a compact soundtrack encoding | `stats` on each track |
| Digital design student | A circuit with a known right answer | `compile`, then simulate and synthesize |
| Core or emulator author | Reference register traces | `verify` against your dump |
| Synthesis researcher | A benchmark with exact pass or fail | Add an encoding, run `npm run bench` |
