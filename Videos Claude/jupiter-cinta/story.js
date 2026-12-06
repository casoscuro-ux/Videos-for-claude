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
  sign: [11.4, 15.2],      // bulkhead sign MÓDULO C readable
  zoom: [15.8, 17.0], unzoom: [20.35, 20.9],
  keyOn: [15.6, 20.9],     // the key-shaped thing in frame (far, dead lights)
  notice1: [21.25, 24.3],  // crouched on the procedure sheet
  flick: [6.33, 20.95],    // blackouts
  scuttle: [3.5, 4.3],     // a key crosses the far end of the corridor
  jump: [6.45, 6.66],      // in the blackout after "llaves": a key right next to the lens
  charge: [19.88, 20.95],  // on "patas" the zoomed key runs at the camera
  whip: [24.3, 24.62],     // "cuerpo": the camera whips back; the copy is in the corridor
  shots: [25.7, 26.15, 26.6, 27.64, 27.98], shotZ: [-15.0, -13.7, -12.7, -12.0, -11.55],
  run: [28.3, 30.9], look: [29.45, 30.0],   // turn and run; one look back at what is chasing
  turn: [30.9, 31.45],     // turns around on "dentro": the copy is right there
  copyOn: [24.45, 33.2],
  crowd: [44.3, 47.3], crowdJump: 46.62,     // "versiones": a row of identical copies; in the silence they are suddenly closer
  climb: [56.3, 57.85],    // a key climbs onto the shelf in front of the lens
  hold: [31.5, 33.2],      // held breath: handheld frozen
  hush: [32.0, 33.2],      // digital silence
  tear: [33.2, 33.88],     // tracking tear → same framing, the year jumps, the ship is an archive
  noticeA: [35.15, 38.9], noticeB: [40.05, 44.0],
  hush2: [46.52, 48.08],
  juno: [51.0, 54.45],
  setDown: [54.45, 56.1],
  recOff: 57.85,           // tape counter reaches 0:07:30, the tape rewinds into its first frame
  end: 59.0,
};
export const CHIMES = [T.chime, 33.45];

// —— Camera ——
export const POS = track([
  [0, [0.1, 0.6]], [1.1, [0.1, 0.6]], [6.25, [0.1, -4.4]], [7.6, [0.1, -4.55]], [14.0, [0.05, -9.8]], [20.4, [0.05, -9.8]],
  [21.2, [-0.42, -10.9]], [24.3, [-0.42, -10.9]], [24.62, [-0.05, -10.85]], [25.6, [0.05, -10.75]], [28.3, [0.05, -10.55]],
  [30.9, [0.12, -5.6]], [31.45, [0.1, -5.45]], [33.9, [0.1, -5.45]], [35.2, [-0.45, -7.4]], [38.9, [-0.45, -7.4]], [40.05, [0.4, -10.6]], [44.0, [0.4, -10.6]], [46.4, [0.1, -14.4]], [48.1, [0.1, -14.4]],
  [49.0, [0.35, -16.0]], [51.0, [3.3, -16.0]], [54.45, [3.45, -16.0]], [56.1, [4.2, -15.6]], [DUR, [4.2, -15.6]],
]);
export const YAW = monotone([
  [0, 0], [6.28, 0], [6.5, -0.95], [7.1, -0.9], [7.8, 0], [20.4, 0], [21.2, PI / 2], [24.3, PI / 2], [24.62, 0.03], [28.3, 0.0], [28.72, PI], [29.45, PI], [29.6, 0.22], [29.95, 0.25], [30.12, PI], [30.9, PI], [31.45, 0.02], [33.9, 0.0],
  [35.15, PI / 2], [38.9, PI / 2], [40.05, -PI / 2], [44.0, -PI / 2], [45.0, 0.05], [48.1, 0.0], [49.0, -PI / 2], [54.45, -PI / 2],
  [56.1, PI / 2 + 0.05], [DUR, PI / 2 + 0.05],
]);
export const PITCH = monotone([
  [0, -0.04], [11.0, -0.02], [12.2, 0.2], [14.6, 0.18], [15.4, 0.0], [20.4, 0.0], [21.2, 0.0], [24.3, 0.0], [24.62, 0.0], [28.3, 0.02], [28.7, -0.1], [30.9, -0.08], [31.45, 0.03], [33.9, 0.0],
  [35.2, 0.0], [44.0, 0.0], [45.0, -0.03], [51.0, -0.02], [54.45, 0.0], [56.1, -0.02], [DUR, -0.02],
]);
// Height offset: crouch so the lens is parallel to the paper; the camera set down on a shelf at the end
export const CAMH = monotone([
  [0, 0], [20.4, 0], [21.2, -0.14], [24.3, -0.14], [24.62, 0], [28.6, -0.06], [30.9, -0.08], [31.45, 0], [35.0, 0], [35.2, -0.14], [38.9, -0.14], [40.05, -0.12], [44.0, -0.12],
  [44.6, 0], [49.0, 0], [51.0, 0.02], [54.45, 0.02], [55.6, -0.5], [56.1, -0.52], [DUR, -0.52],
]);
// Horizontal field of view (degrees)
export const FOV = monotone([[0, 52], [15.8, 52], [17.0, 20], [20.35, 20], [20.9, 52], [DUR, 52]]);
// Autofocus distance (m): hunting = overshoot, slip, lock
export const FOCUS = monotone([
  [0, 0.35], [0.7, 0.5], [1.1, 4.5], [1.4, 3.0], [15.8, 3.0], [16.5, 0.6], [16.95, 9], [17.14, 21.2], [17.75, 21.2], [18.0, 70], [18.5, 2.2],
  [19.1, 7], [19.6, 1.4], [19.88, 21.2], [20.4, 14], [20.95, 3], [21.25, 0.45], [21.5, 0.75], [21.7, 0.7], [24.3, 0.7], [24.62, 6.5], [25.6, 4], [27.6, 1.6], [28.3, 1.1], [28.7, 3], [30.9, 3], [31.45, 2.4],
  [33.9, 2.2], [34.6, 4], [35.0, 0.4], [35.3, 0.72], [35.5, 0.67], [38.9, 0.67], [39.5, 4], [40.0, 0.5], [40.3, 0.75], [40.45, 0.72],
  [44.0, 0.72], [44.5, 6], [46.6, 3.5], [48.1, 5], [50.7, 1.8], [51.0, 0.55], [51.3, 0.78], [51.5, 0.75], [54.45, 0.75], [55.8, 4], [56.2, 1.3], [56.6, 3], [57.0, 0.6], [57.3, 0.45], [DUR, 0.4],
]);
export const APER = monotone([[0, 3.0], [15.8, 3.0], [17.0, 12], [20.35, 12], [20.9, 3.0], [DUR, 3.0]]);
// Fear (0 calm … 1 trembling)
export const FEAR = monotone([
  [0, .12], [6.3, .15], [6.6, .55], [8.0, .2], [14.5, .25], [17.2, .6], [19.9, .9], [20.9, 1], [21.6, .5], [23, .35], [24.3, .5], [24.7, .9], [28.3, 1], [30.9, 1], [31.45, .7], [33.2, .6],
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
