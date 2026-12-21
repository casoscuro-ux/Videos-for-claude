// Post chain of the cartoon-3d-short look (ink -> lens blur -> bloom -> Neutral tone map -> grade), rewritten with few
// taps because this machine renders WebGL on the CPU: the skill's own passes take several seconds per frame here.
import * as THREE from 'three';

export const NOINK = 3; // paper cards, sky and light cones: never outlined by the world ink
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const DIST = `
uniform float cNear, cFar;
float lin(float z){ return cNear * cFar / (cFar - z * (cFar - cNear)); }`;

const INK = `${DIST}
uniform sampler2D tCol, tNor, tDep, tMain; uniform vec2 px; uniform vec3 fogCol; uniform float fogFar; varying vec2 vUv;
float edge(vec2 o, vec3 n0, float w0, float z0){
  vec2 a = vUv - o, b = vUv + o;
  float za = lin(texture2D(tDep, a).x), zb = lin(texture2D(tDep, b).x);
  float s = (1.0 / za + 1.0 / zb - 2.0 * w0) * z0;
  float e = smoothstep(0.012, 0.035, -s);
  vec4 na = texture2D(tNor, a), nb = texture2D(tNor, b);
  if (abs(za - z0) < z0 * 0.02 && na.a > 0.5) e = max(e, 0.85 * smoothstep(0.80, 0.62, dot(n0, na.xyz)));
  if (abs(zb - z0) < z0 * 0.02 && nb.a > 0.5) e = max(e, 0.85 * smoothstep(0.80, 0.62, dot(n0, nb.xyz)));
  return e;
}
void main(){
  vec4 c = texture2D(tCol, vUv); vec4 n = texture2D(tNor, vUv);
  float zm = lin(texture2D(tMain, vUv).x), ink = 0.0, z = zm;
  if (n.a > 0.5) {
    z = lin(texture2D(tDep, vUv).x);
    if (zm > z * 0.985 - 0.03) {
      float w = mix(1.0, 0.62, clamp(log(z / 5.0) / 2.6, 0.0, 1.0));
      for (int r = 1; r <= 3; r++) {
        float k = float(r) * w, g = r == 3 ? 0.55 : 1.0;
        ink = max(ink, g * edge(vec2(px.x * k, 0.0), n.xyz, 1.0 / z, z));
        ink = max(ink, g * edge(vec2(0.0, px.y * k), n.xyz, 1.0 / z, z));
        if (r == 2) { ink = max(ink, edge(px * k * 0.75, n.xyz, 1.0 / z, z)); ink = max(ink, edge(vec2(px.x, -px.y) * k * 0.75, n.xyz, 1.0 / z, z)); }
      }
      ink *= 1.0 - smoothstep(60.0, 200.0, z);
    }
  }
  vec3 g = pow(max(c.rgb, 0.0), vec3(1.0 / 2.2));
  g = mix(g, mix(vec3(0.04, 0.03, 0.07), pow(fogCol, vec3(1.0 / 2.2)), 0.35 * clamp(z / fogFar, 0.0, 1.0)), ink);
  gl_FragColor = vec4(pow(g, vec3(2.2)), clamp(zm / 200.0, 0.0, 1.0));
}`;

// half-size gather; alpha = blur radius of the result (so near blur can spread over sharp pixels in the final mix)
const LENS = `
uniform sampler2D tCol; uniform vec2 px; uniform float focus, cInf; varying vec2 vUv;
float coc(float a){ float d = max(a * 200.0, 0.05); float c = cInf * (1.0 - focus / d); return clamp(c < 0.0 ? c * 1.15 : c, -26.0, 26.0); }
void main(){
  vec4 c0 = texture2D(tCol, vUv); float r0 = coc(c0.a); vec3 acc = c0.rgb; float w = 1.0, m = abs(r0);
  if (cInf > 0.5) for (int i = 0; i < 22; i++) {
    float rr = sqrt((float(i) + 0.5) / 22.0) * 26.0, a = float(i) * 2.39996;
    vec4 s = texture2D(tCol, vUv + vec2(cos(a), sin(a)) * rr * px); float rs = coc(s.a);
    float lim = (s.a > c0.a + 0.002) ? min(abs(rs), abs(r0)) : abs(rs);
    float k = clamp(lim - rr + 1.5, 0.0, 1.0); acc += s.rgb * k; w += k;
    if (rs < 0.0 && s.a < c0.a) m = max(m, k * -rs);
  }
  gl_FragColor = vec4(acc / w, m);
}`;
const BRIGHT = 'uniform sampler2D tCol; varying vec2 vUv; void main(){ vec3 c = texture2D(tCol, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(min(c, vec3(8.0)) * smoothstep(1.0, 1.6, l), 1.0); }';
const BLUR = 'uniform sampler2D tCol; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 a = vec3(0.0); float w = 0.0; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.0); a += texture2D(tCol, vUv + dir * float(i) * 1.5).rgb * k; w += k; } gl_FragColor = vec4(a / w, 1.0); }';
const FINAL = `
uniform sampler2D tCol, tLens, tBloom; uniform float cInf, sat, con, vig, flash; uniform vec3 tint, flashC; varying vec2 vUv;
vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)); float o = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < 0.76) return c;
  float d = 0.24, np = 1.0 - d * d / (p + d - 0.76); c *= np / p; return mix(c, vec3(np), 1.0 - 1.0 / (0.15 * (p - np) + 1.0)); }
void main(){
  vec3 c = texture2D(tCol, vUv).rgb;
  if (cInf > 0.5) { vec4 l = texture2D(tLens, vUv); c = mix(c, l.rgb, smoothstep(1.2, 3.5, l.a)); }
  c += texture2D(tBloom, vUv).rgb * 0.55;
  c = pow(clamp(neutral(c), 0.0, 1.0), vec3(1.0 / 2.2));
  c = mix(c, c * c * (3.0 - 2.0 * c), con);
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(y), c, sat) + tint * (1.0 - y);
  vec2 q = vUv * 2.0 - 1.0; c *= 1.0 - vig * smoothstep(0.45, 1.0, length(q) * 0.7071);
  c = mix(c, flashC, flash);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

const NORMAL_V = 'varying vec3 vN; void main(){ vec4 q = vec4(normal, 0.0);\n#ifdef USE_INSTANCING\n q = instanceMatrix * q;\n#endif\n vN = normalMatrix * q.xyz; vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n gl_Position = projectionMatrix * modelViewMatrix * p; }';
const NORMAL_F = 'varying vec3 vN; void main(){ gl_FragColor = vec4(normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0), 1.0); }';

export type Grade = {sat: number; con: number; vig: number; tint: [number, number, number]};

export class Post {
	private main: THREE.WebGLRenderTarget;
	private nor: THREE.WebGLRenderTarget;
	private ink: THREE.WebGLRenderTarget;
	private half: THREE.WebGLRenderTarget;
	private b1: THREE.WebGLRenderTarget;
	private b2: THREE.WebGLRenderTarget;
	private nMat = new THREE.ShaderMaterial({vertexShader: NORMAL_V, fragmentShader: NORMAL_F, side: THREE.DoubleSide});
	private m: Record<string, THREE.ShaderMaterial>;
	private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
	private fs = new THREE.Scene();
	private fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	constructor(
		private r: THREE.WebGLRenderer,
		w: number,
		h: number,
	) {
		const rt = (k: number, o: THREE.RenderTargetOptions = {}) => new THREE.WebGLRenderTarget(Math.round(w / k), Math.round(h / k), {type: THREE.HalfFloatType, depthBuffer: false, ...o});
		const near = {minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter} as const;
		this.main = rt(1, {samples: 4, depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType)});
		this.nor = rt(1, {...near, depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType)});
		this.ink = rt(1);
		this.half = rt(2);
		this.b1 = rt(4);
		this.b2 = rt(4);
		const mk = (fragmentShader: string, u: Record<string, unknown>) =>
			new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, {value}])), depthTest: false, depthWrite: false});
		const px = new THREE.Vector2(1 / w, 1 / h);
		this.m = {
			ink: mk(INK, {tCol: this.main.texture, tNor: this.nor.texture, tDep: this.nor.depthTexture, tMain: this.main.depthTexture, px, cNear: 0.1, cFar: 900, fogCol: new THREE.Color(), fogFar: 200}),
			lens: mk(LENS, {tCol: this.ink.texture, px, focus: 5, cInf: 0}),
			bright: mk(BRIGHT, {tCol: this.ink.texture}),
			blur: mk(BLUR, {tCol: this.b1.texture, dir: new THREE.Vector2()}),
			final: mk(FINAL, {tCol: this.ink.texture, tLens: this.half.texture, tBloom: this.b1.texture, cInf: 0, sat: 1, con: 0, vig: 0, tint: new THREE.Vector3(), flash: 0, flashC: new THREE.Color(1, 1, 1)}),
		};
		this.quad.frustumCulled = false;
		this.fs.add(this.quad);
	}
	private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) {
		this.quad.material = m;
		this.r.setRenderTarget(to);
		this.r.render(this.fs, this.fc);
	}
	render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, o: {focus: number; blur: number; grade: Grade; flash: number; flashC: string}) {
		const {r, m} = this;
		r.shadowMap.autoUpdate = true;
		r.setRenderTarget(this.main);
		r.setClearColor(0, 1);
		r.clear();
		r.render(scene, cam);
		r.shadowMap.autoUpdate = false;
		cam.layers.disable(NOINK);
		scene.overrideMaterial = this.nMat;
		r.setRenderTarget(this.nor);
		r.setClearColor(0, 0);
		r.clear();
		r.render(scene, cam);
		scene.overrideMaterial = null;
		cam.layers.enable(NOINK);
		const fog = scene.fog as THREE.Fog;
		m.ink.uniforms.cNear.value = cam.near;
		m.ink.uniforms.cFar.value = cam.far;
		m.ink.uniforms.fogCol.value.copy(fog.color);
		m.ink.uniforms.fogFar.value = fog.far;
		this.pass(m.ink, this.ink);
		m.lens.uniforms.focus.value = o.focus;
		m.lens.uniforms.cInf.value = m.final.uniforms.cInf.value = o.blur;
		if (o.blur > 0.5) this.pass(m.lens, this.half);
		this.pass(m.bright, this.b1);
		for (let i = 0; i < 2; i++)
			for (const [a, b, x, y] of [[this.b1, this.b2, 1, 0], [this.b2, this.b1, 0, 1]] as const) {
				m.blur.uniforms.tCol.value = a.texture;
				m.blur.uniforms.dir.value.set((x * (1 + i * 2)) / a.width, (y * (1 + i * 2)) / a.height);
				this.pass(m.blur, b);
			}
		const u = m.final.uniforms;
		u.sat.value = o.grade.sat;
		u.con.value = o.grade.con;
		u.vig.value = o.grade.vig;
		u.tint.value.set(...o.grade.tint);
		u.flash.value = o.flash;
		u.flashC.value.set(o.flashC).convertLinearToSRGB();
		this.pass(m.final, null);
	}
}
