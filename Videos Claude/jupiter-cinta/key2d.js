// The presence, drawn as organic Canvas2D silhouettes (metres, origin = ground at the centre; y up).
// Black = body. Pure red = holes (the "face"): the shader shows the amber behind through them.
// drawKey: an antique key standing on too many legs. drawCopy: a crew member who is wrong by a little, with the key's bow for a head.
const P = (x, y) => ({ x, y });
const lerp = (a, b, t) => a + (b - a) * t;
function limb(x, pts, widths, S) {
  x.lineCap = 'round'; x.lineJoin = 'round';
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], n = 8;
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n;
      x.lineWidth = lerp(widths[i], widths[i + 1], (t0 + t1) / 2) * S;
      x.beginPath(); x.moveTo(lerp(a.x, b.x, t0) * S, -lerp(a.y, b.y, t0) * S); x.lineTo(lerp(a.x, b.x, t1) * S, -lerp(a.y, b.y, t1) * S); x.stroke();
    }
  }
}
function blob(x, cx, cy, rx, ry, S, wob = 0, seed = 0) {
  x.beginPath();
  for (let k = 0; k <= 48; k++) {
    const a = k / 48 * Math.PI * 2, r = 1 + wob * (Math.sin(a * 3 + seed) * .5 + Math.sin(a * 5 + seed * 2) * .3);
    const px = (cx + Math.cos(a) * rx * r) * S, py = -(cy + Math.sin(a) * ry * r) * S;
    k ? x.lineTo(px, py) : x.moveTo(px, py);
  }
  x.closePath(); x.fill();
}
function face(x, cx, cy, S, eyes, sc = 1) {
  if (eyes <= 0) return;
  x.fillStyle = `rgb(255,0,0)`;
  blob(x, cx - .075 * sc, cy + .02 * sc, .04 * sc, .05 * sc * eyes, S);
  blob(x, cx + .075 * sc, cy + .02 * sc, .04 * sc, .05 * sc * eyes, S);
  x.fillRect((cx - .07 * sc) * S, -(cy - .1 * sc) * S, .14 * sc * S, .018 * sc * S);
  x.fillStyle = '#000';
}
// o.ph: slow gait phase (legs shift), o.eyes 0..1
export function drawKey(x, S, o = {}) {
  const ph = o.ph || 0; x.save(); x.fillStyle = x.strokeStyle = '#000';
  // legs: eight, jointed, from the lower shaft, knees high, feet spread wide
  const hips = [.95, 1.0, 1.05, 1.1];
  for (let k = 0; k < 8; k++) {
    const sd = k < 4 ? -1 : 1, i = k % 4, hy = hips[i];
    const sw = Math.sin(ph + k * 1.7) * .04;
    const foot = P(sd * (.35 + i * .17) + sw, 0), knee = P(sd * (.2 + i * .1) + sw * .5, hy + .25 + i * .04);
    limb(x, [P(sd * .03, hy), knee, foot], [.045, .03, .014], S);
  }
  // shaft + collar
  limb(x, [P(0, .78), P(0, 1.56)], [.1, .1], S);
  limb(x, [P(-.07, 1.5), P(.07, 1.5)], [.05, .05], S); limb(x, [P(-.06, 1.42), P(.06, 1.42)], [.035, .035], S);
  // bit: stepped wards sticking out to one side at the bottom
  x.fillRect(.03 * S, -1.02 * S, .2 * S, .24 * S);
  x.clearRect(.15 * S, -0.94 * S, .08 * S, .06 * S); x.clearRect(.09 * S, -0.86 * S, .05 * S, .08 * S);
  // bow: an ornate oval with three lobes; the face is in it
  blob(x, 0, 1.82, .27, .3, S, .12, 1.3);
  blob(x, -.22, 1.98, .08, .08, S); blob(x, .22, 1.98, .08, .08, S); blob(x, 0, 2.12, .08, .07, S);
  face(x, 0, 1.82, S, o.eyes ?? 1, 1.2);
  x.restore();
}
export function drawCopy(x, S, o = {}) {
  const ph = o.ph || 0; x.save(); x.fillStyle = x.strokeStyle = '#000';
  // jumpsuit legs, slightly too long
  for (const sd of [-1, 1]) {
    limb(x, [P(sd * .09, 1.08), P(sd * .1, .58), P(sd * .1, .06)], [.16, .12, .1], S);
    blob(x, sd * .11, .035, .065, .04, S);
  }
  // torso: narrow, shoulders high
  x.beginPath();
  const tor = [[-.15, 1.06], [-.19, 1.4], [-.2, 1.62], [-.12, 1.7], [.12, 1.7], [.2, 1.62], [.19, 1.4], [.15, 1.06]];
  tor.forEach(([a, b], k) => k ? x.lineTo(a * S, -b * S) : x.moveTo(a * S, -b * S)); x.closePath(); x.fill();
  // arms to below the knee, hanging, a slow drift
  for (const sd of [-1, 1]) {
    const d = Math.sin(ph + sd) * .02;
    limb(x, [P(sd * .19, 1.64), P(sd * .25 + d, 1.18), P(sd * .24 + d, .62)], [.085, .065, .05], S);
  }
  // long neck, small head: the key's bow
  limb(x, [P(0, 1.68), P(.02, 1.86)], [.07, .06], S);
  blob(x, .03, 1.98, .12, .14, S, .1, 2.1);
  face(x, .03, 1.98, S, o.eyes ?? 1, .55);
  // the person still inside: a face and two hands pressed against the chest from within (holes: the amber shows through)
  if (o.inside) {
    x.fillStyle = 'rgb(255,0,0)';
    blob(x, 0, 1.4, .085, .1, S, .08, 4.2);
    x.fillStyle = '#000'; blob(x, -.03, 1.42, .014, .02, S); blob(x, .03, 1.42, .014, .02, S); blob(x, 0, 1.355, .02, .028, S);
    x.fillStyle = x.strokeStyle = 'rgb(255,0,0)';
    for (const sd of [-1, 1]) { blob(x, sd * .13, 1.5, .045, .055, S, .1, sd); for (let k = 0; k < 4; k++) limb(x, [P(sd * (.1 + k * .022), 1.54), P(sd * (.09 + k * .028), 1.6)], [.014, .01], S); }
    x.strokeStyle = x.fillStyle = '#000';
  }
  x.restore();
}
