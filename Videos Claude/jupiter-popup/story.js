// Timeline of "LLAVES" (pop-up book). Times are on the edited narration voice/voice.wav (see tools/voice.py).
export const DUR = 59.0;
// page turns: the leaf lifts over [a, b]; spread i's pieces fold just before, spread i+1's rise as the leaf lands
export const TURN = [[7.6, 8.3], [13.95, 14.6], [48.1, 48.8]];
export const RISE = [-1, TURN[0][1] - .15, TURN[1][1] - .15, TURN[2][1] - .15];
export const FOLD = [TURN[0][0] - .25, TURN[1][0] - .25, TURN[2][0] - .25, 54.6];
export const T = {
  boxUp: .24, clicks: [1.06, 1.56, 2.3], llaves: 6.36,
  ship: [9.18, 13.6], jup: 10.68, cal: 13.28,
  keys: [15.82, 16.3, 17.14], eyes: 18.46, legs: 19.88,
  hola: [21.0, 21.95], copyVoice: [22.06, 23.5], flip: [24.42, 24.95],
  shots: [25.7, 26.15, 26.6, 27.64, 27.9], tear: [27.98, 28.7], dentro: 31.5,
  hush: [32.0, 33.88], drain: [33.88, 36.6],
  phoneOn: 38.0, date: 39.36, box: 41.96, grid: 43.08, jump: [45.38, 46.3],
  hush2: [46.52, 48.08], juno: 51.3, sign: 52.8, still: 54.58,
  close: [55.5, 56.9], wave: 57.0,
};
// spoken bubbles in the paper world: [who, t0, t1, text]
export const BUB = [
  ['box', 6.3, 7.85, '¡LLAVES!'],
  ['astro', 20.55, 22.1, '¿Hola?'],
  ['key', 22.06, 23.65, '¿Hola?'],
];
