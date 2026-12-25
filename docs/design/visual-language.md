# Visual language

Tokens live in `site/assets/style.css`, so a shared house style can replace them in one place.

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--bg` | #0b0d14 | #f7f8fc | Page |
| `--surface` | #141826 | #ffffff | Cards, code |
| `--text` | #e8ebf5 | #171a26 | Body |
| `--a` | #7cf2c2 | #08745a | Voice A, primary action, success |
| `--b` | #ff8fab | #b4234f | Voice B, errors |
| `--c` | #8fb8ff | #2457b8 | Voice C, bars, focus |
| `--n` | #ffd166 | #8a5a00 | Noise |

- **Type:** system sans for reading, system monospace for data. No web fonts.
- **Motion:** one decorative Three.js scene driven by real song data; short bar growth on results.
  Motion never carries information.
- **Graphics:** plots are generated from songs, not drawn by hand. Diagrams are Mermaid.
- **Voice:** plain sentences, measured numbers, status labels of *working* or *planned*.
- **README:** banner, two badges, status note, quick start, diagram, interface table.
