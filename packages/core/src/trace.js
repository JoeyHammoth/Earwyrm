/** A trace is an array of frames. A frame is Int32Array(9):
 *  tone0, att0, tone1, att1, tone2, att2, noiseMode, att3, noiseReset.
 *  Two traces are equivalent only if every field of every frame is equal. */
export const FIELDS = 9;
export const FIELD_NAMES = ['tone0','att0','tone1','att1','tone2','att2','noise','att3','noiseReset'];
export const FRAME_HZ = 60;
export const CLOCK = 3579545;
export const WIDTH = [10,4,10,4,10,4,3,4,1];

export function silentFrame() {
  return Int32Array.from([0,15,0,15,0,15,0,15,0]);
}

/** Returns null when equal, else the first difference. */
export function firstDifference(a, b) {
  for (let f = 0; f < Math.max(a.length, b.length); f++) {
    if (!a[f] || !b[f]) return { frame: f, field: 'length', expected: a.length, actual: b.length };
    for (let i = 0; i < FIELDS; i++)
      if (a[f][i] !== b[f][i]) return { frame: f, field: FIELD_NAMES[i], expected: a[f][i], actual: b[f][i] };
  }
  return null;
}
