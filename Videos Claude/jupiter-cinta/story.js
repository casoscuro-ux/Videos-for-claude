// Timeline: the single source of truth for camera, lights, focus, tape events, OSD and sound events.
// Times are film seconds on the edited narration (voice/words.json). Coordinates in metres: x east, z south (−z = north, down the corridor);
// yaw 0 = facing north, +π/2 = facing west, −π/2 = facing east.
import { track, monotone } from '/core/lib.js';

const PI = Math.PI;
export const DUR = 59.0;

export const T = {
  rollIn: .5,              // tape picture settles
  title: [.6, 4.4],        // camcorder title generator
  llaves: 6.36,            // the word; blackout + whip
  chime: 7.05,             // PA chime before "Según la historia"
  window: [10.2, 20.95],   // at the porthole: Jupiter (10.68), Callisto drifts in (13.28)
  glass: 14.44,            // "Allí aparecieron": a key slams onto the glass from outside
  zoom: [15.8, 17.0], unzoom: [19.88, 20.3],
  cara: 18.46,             // its pupils find the lens, the mouth opens
  knock: [20.35, 20.6, 20.8],
  flick: [6.33, 20.95],    // blackouts
  scuttle: [3.5, 4.3],     // a key crosses the far end of the corridor
  jump: [6.45, 6.66],      // in the blackout after "llaves": a key right next to the lens
  crew: [21.0, 33.2],      // a crew member down the corridor, back turned
  voz: 22.06, twist: [24.42, 24.62], bodyTurn: [24.9, 25.35],   // "cuerpo": the head turns round alone, then the body follows
  shots: [25.7, 26.15, 26.6, 27.64, 27.98], shotZ: [-14.2, -13.2, -12.4, -11.6, -11.0],
  run: [28.3, 30.9], look: [29.45, 30.0],   // turn and run; one look back: the keys fly after the camera
  turn: [30.9, 31.45],     // turns around on "dentro": the copy is right there, a face inside the broken gold
  hold: [31.5, 33.2],      // held breath: handheld frozen
  hush: [32.0, 33.2],      // digital silence
  tear: [33.2, 33.88],     // tracking tear → same framing, the year jumps, the ship is an archive
  phone: [37.8, 44.3], blackbox: 40.62, spread: 42.92, ai: 44.28,   // a phone plays the clip; the black box; then every screen on the shelves
  crowd: [44.3, 47.3], crowdJump: 46.62,     // "versiones": a row of identical copies; in the silence they are suddenly closer
  hush2: [46.52, 48.08],
  juno: [51.0, 54.45],
  setDown: [54.45, 56.1],
  climb: [56.3, 57.85],    // a key climbs onto the shelf in front of the lens
  recOff: 57.85,           // tape counter reaches 0:07:30, the tape rewinds into its first frame
  end: 59.0,
};
export const CHIMES = [T.chime, 33.45];

// —— Camera ——
export const POS = track([
  [0, [0.1, 0.6]], [1.1, [0.1, 0.6]], [6.25, [0.1, -4.4]], [7.6, [0.1, -4.55]], [9.7, [-0.2, -8.3]], [10.3, [-0.3, -8.55]], [20.95, [-0.3, -8.55]],
  [21.7, [-0.1, -8.8]], [22.4, [0, -9.0]], [28.3, [0, -9.0]], [30.9, [0.1, -4.0]], [31.45, [0.1, -3.9]], [33.9, [0.1, -3.9]],
  [34.6, [0.1, -4.2]], [37.6, [0.15, -8.4]], [38.5, [0.72, -10.55]], [42.9, [0.72, -10.55]], [43.7, [0.2, -10.0]], [44.4, [0.2, -10.6]], [46.4, [0.1, -14.4]], [48.1, [0.1, -14.4]],
  [49.0, [0.35, -16.0]], [51.0, [3.3, -16.0]], [54.45, [3.45, -16.0]], [56.1, [4.2, -15.6]], [DUR, [4.2, -15.6]],
]);
export const YAW = monotone([
  [0, 0], [6.28, 0], [6.5, -0.95], [7.1, -0.9], [7.8, 0], [8.9, 0], [10.2, PI / 2], [20.95, PI / 2], [21.65, 0], [28.3, 0], [28.72, PI], [29.45, PI], [29.6, 0.22], [29.95, 0.25], [30.12, PI], [30.9, PI], [31.45, 0.02], [33.9, 0.0],
  [35.5, 0.3], [36.8, -0.2], [37.6, -0.6], [38.5, -PI / 2], [42.9, -PI / 2], [43.7, -0.55], [44.4, -0.3], [45.0, 0.05], [48.1, 0.0], [49.0, -PI / 2], [54.45, -PI / 2],
  [56.1, PI / 2 + 0.05], [DUR, PI / 2 + 0.05],
]);
export const PITCH = monotone([
  [0, -0.04], [7.6, -0.02], [10.3, -0.06], [20.95, -0.06], [21.6, 0.0], [28.3, 0.02], [28.7, -0.1], [30.9, -0.08], [31.45, 0.17], [33.2, 0.15], [33.9, 0.0],
  [37.6, 0.0], [38.5, -0.3], [42.9, -0.3], [43.7, -0.02], [44.0, -0.03], [45.0, -0.03], [51.0, -0.02], [54.45, 0.0], [56.1, -0.02], [DUR, -0.02],
]);
// Height offset: crouch at the phone; the camera set down on a shelf at the end
export const CAMH = monotone([
  [0, 0], [28.6, -0.06], [30.9, -0.08], [31.45, 0], [37.6, 0], [38.5, -0.48], [42.9, -0.48], [44.0, -0.1], [44.6, 0], [49.0, 0], [51.0, 0.02], [54.45, 0.02], [55.6, -0.5], [56.1, -0.52], [DUR, -0.52],
]);
// Horizontal field of view (degrees): the zoom into the face on the glass, a punch-in when the head turns
export const FOV = monotone([[0, 52], [15.8, 52], [17.0, 22], [19.88, 22], [20.3, 52], [24.42, 52], [24.6, 36], [25.4, 46], [25.7, 52], [DUR, 52]]);
// Autofocus distance (m): hunting = overshoot, slip, lock
export const FOCUS = monotone([
  [0, 0.35], [0.7, 0.5], [1.1, 4.5], [1.4, 3.0], [7.6, 3.0], [9.9, 1.2], [10.4, 0.6], [10.7, 9], [11.0, 40], [14.44, 40], [14.6, 0.5], [14.9, 0.95], [15.1, 0.84],
  [16.5, 0.6], [16.9, 0.86], [20.95, 0.86], [21.6, 6], [22.0, 6.2], [24.4, 6.2], [25.6, 5.2], [26.15, 4.2], [26.6, 3.4], [27.64, 2.6], [27.98, 2.0], [28.3, 1.5], [28.7, 3], [29.45, 3], [29.6, 1.8], [30.0, 1.8], [30.12, 3], [30.9, 3],
  [31.3, 0.55], [31.6, 0.95], [31.75, 0.85], [33.9, 0.85], [34.6, 4], [37.6, 3], [38.3, 0.15], [38.6, 0.32], [38.75, 0.27], [42.9, 0.27], [43.6, 3.2],
  [44.5, 6], [46.6, 3.5], [48.1, 5], [50.7, 1.8], [51.0, 0.55], [51.3, 0.78], [51.5, 0.75], [54.45, 0.75], [55.8, 4], [56.2, 1.3], [56.6, 3], [57.0, 0.6], [57.3, 0.45], [DUR, 0.4],
]);
export const APER = monotone([[0, 3.0], [15.8, 3.0], [17.0, 12], [19.88, 12], [20.3, 3.0], [DUR, 3.0]]);
// Fear (0 calm … 1 trembling)
export const FEAR = monotone([
  [0, .12], [6.3, .15], [6.6, .55], [8.0, .2], [14.3, .2], [14.5, .9], [16, .5], [18.4, .6], [19.9, .9], [20.9, 1], [21.6, .4], [24.3, .45], [24.5, 1], [28.3, 1], [30.9, 1], [31.45, .8], [33.2, .6],
  [33.9, .3], [40, .2], [44.3, .55], [46.6, .9], [47.6, .5], [51, .3], [56, .2], [57.2, 1], [DUR, 1],
]);
export const STILL = t => t >= T.setDown[1] - 0.15;   // camera resting on the shelf: no handheld

// —— OSD: the same tape, the year jumps at the tear ——
export const date = t => t < T.tear[0] + .35 ? 'NOV.21.2011' : 'NOV.21.2026';
export const clock = t => t < T.tear[0] + .35 ? (t < 31 ? 'PM 11:47' : 'PM 11:48') : 'PM 11:48';
export const battery = t => t < T.tear[0] + .35 ? 3 : 1;
// Tape counter: the last minute of a 7 min 30 s tape
export function counter(t) {
  const s = Math.min(450, Math.floor(391 + (t / T.recOff) * 59));
  return `0:0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
