// The hologram. Shell's layers are quiet glass, drawn in one pale line. Each shows its own colour once, as it is drawn, then lets it go.
// The ShellHub layer is the only lit object: a solid blue slab that throws light on everything around it.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, Shape, ShapeGeometry, TextureLoader, Vector2, Vector3, WebGLRenderer } from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

const PACE = 1.6; // how fast the story moves
const W = 3.4, H = 2.312, T = .1, SLAB = .3, R = .16, LINE = "#D3DFFA", BLUE = "#3E78FF", GLASS = "#111B3D";
const ring = (w, h, r, n = 9) => { const p = []; for (const [cx, cy, s] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]]) for (let i = 0; i <= n; i++) { const a = (s + i / n) * Math.PI / 2; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } p.push(p[0]); return p; };
const circle = (x, y, r, n = 40) => [...Array(n + 1)].map((_, i) => [x + r * Math.cos(i / n * Math.PI * 2), y + r * Math.sin(i / n * Math.PI * 2)]);
const COL = "\n#include <colorspace_fragment>\n}", VERT = "varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";
// a = line art. seen = how far it is drawn. heat = the layer's own colour, fading. lit = blue light from the ShellHub slab.
const FACE = `varying vec2 u; uniform sampler2D map; uniform vec3 tone, fill, accent; uniform float fillA, show, draw, time, heat, lit, solid, hub;
void main(){ float a=texture2D(map,u).r*max(hub,step(u.x,.815)); float d=u.x*.55+(1.-u.y)*.45; float seen=smoothstep(draw,draw-.05,d); float edge=exp(-abs(d-draw)*20.)*step(.001,draw)*step(draw,1.05);
 vec2 q=(u-.5)*vec2(1.,.7); float g=smoothstep(1.,.0,d); vec3 f=fill*mix(.62+g*.95,.72+g*.62,solid); f+=vec3(.05,.19,1.)*lit*(.05+.42*exp(-dot(q,q)*9.));
 float s=exp(-pow((d-fract(time*.09)*2.2+.5)*7.,2.)); f+=mix(vec3(.05,.08,.18),vec3(.35,.45,.6),solid)*s*.55;
 vec3 t=mix(tone,accent,heat); vec3 c=mix(f,t,a*seen); c+=accent*edge*(.16+a*.6); gl_FragColor=vec4(c,max(fillA,a*seen)*show);${COL}`;
const SIDE = `varying vec2 u; uniform vec3 tone; uniform float show, alpha; void main(){ gl_FragColor=vec4(tone*(.45+.75*u.y),alpha*show);${COL}`;
const RAY = `varying vec2 u; uniform vec3 tone; uniform float show; void main(){ gl_FragColor=vec4(tone,pow(1.-u.y,2.2)*show);${COL}`;
const GLOW = `varying vec2 u; uniform vec3 tone; uniform float show; void main(){ float r=length(u-.5)*2.; gl_FragColor=vec4(tone,pow(max(0.,1.-r),2.4)*show);${COL}`;
const FLOOR = `varying vec2 u; uniform sampler2D map; uniform vec3 tone, hot; uniform float show, lit, wave; void main(){ float r=length(u-.5)*2.; float w=exp(-abs(r-wave)*14.)*step(.01,wave)*(1.-wave); float f=pow(max(0.,1.-r),1.7); gl_FragColor=vec4(mix(tone,hot,min(1.,lit*.8+w)),(texture2D(map,u).r*(.17+.16*lit+w*.9)+w*.10)*f*show);${COL}`;
const DOT = `varying vec2 u; uniform vec3 tone; uniform float show; void main(){ float r=length(u-.5)*2.; float a=smoothstep(.26,.16,r)+.4*pow(max(0.,1.-r),2.6); gl_FragColor=vec4(mix(tone,vec3(1.),smoothstep(.24,.0,r)),a*show);${COL}`;

export function createStage({ canvas, base = "assets/h/", cases, still, onFrame }) {
  const gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const scene = new Scene(), cam = new PerspectiveCamera(19, 1, 1, 60), root = new Group(), spin = new Group(); cam.position.z = 21; scene.add(root); root.add(spin);
  const loader = new TextureLoader(), tex = {}, clock = { value: 0 }, U = (v) => ({ value: v }), C = (c) => U(new Color(c));
  const load = (k) => (tex[k] ??= loader.loadAsync(`${base}${k}.webp`).then((t) => { t.anisotropy = gl.capabilities.getMaxAnisotropy(); t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return (tex[k] = t); }));
  const loadCase = (k) => Promise.all(["front", "settings", "back", "part"].map((x) => load(`${k}_${x}`)));
  const mat = (fragmentShader, uniforms, extra = {}) => new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false, ...extra });
  const rim = ring(W, H, R), sheet = new ShapeGeometry((() => { const s = new Shape(); rim.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; })()), uv = sheet.attributes.uv, at = sheet.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) / W + .5, at.getY(i) / H + .5);
  // A strip that follows the plate's outline: its side, or a curtain of light.
  function strip(z0, z1) { const p = [], t = [], ix = []; rim.forEach(([x, y], i) => { p.push(x, y, z0, x, y, z1); t.push(0, 0, 0, 1); if (i) { const a = i * 2; ix.push(a - 2, a, a - 1, a, a + 1, a - 1); } }); const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(t), 2)); g.setIndex(ix); return g; }
  const wires = [];
  function wire(points, z, tone, order, width = 1.4, { shine, ...extra } = {}) {
    const g = new LineGeometry(); g.setPositions(points.flatMap(([x, y, zz]) => [x, y, zz ?? z]));
    if (shine) g.setColors(points.flatMap(([x, y]) => { const k = .34 + .9 * Math.pow(Math.abs(Math.cos(Math.atan2(y, x) - 2.5)), 3); return [k, k, k]; })); // light catches two corners of the rim
    const m = new LineMaterial({ color: tone, linewidth: width, transparent: true, depthTest: false, depthWrite: false, vertexColors: !!shine, ...extra }), l = new Line2(g, m); l.computeLineDistances(); l.renderOrder = order; l.full = points.length - 1; l.base = m.opacity; l.home = new Color(tone); wires.push(l); return l;
  }
  function layer(name, order, tone, { accent = tone, fill = GLASS, fillA = .9, depth = T, dashed = false, solid = 0 } = {}) {
    const g = new Group(), L = [], dash = dashed ? { dashed: true, dashSize: .07, gapSize: .07 } : { shine: true };
    const side = new Mesh(strip(-depth, 0), mat(SIDE, { tone: C(solid ? "#1746D8" : "#2A3A72"), show: U(0), alpha: U(dashed ? 0 : solid ? 1 : .8) })); side.renderOrder = order;
    if (!dashed) L.push(wire(rim, -depth, tone, order + .05, 1, { opacity: solid ? .8 : .45, shine: true }));
    const face = new Mesh(sheet, mat(FACE, { map: U(null), tone: C(tone), accent: C(accent), fill: C(fill), fillA: U(fillA), show: U(0), draw: U(0), time: clock, heat: U(0), lit: U(0), solid: U(solid), hub: U(dashed ? 0 : 1) })); face.renderOrder = order + .1;
    L.push(wire(rim, 0, tone, order + .2, solid ? 2.2 : 1.5, dash)); g.add(side, face, ...L); spin.add(g); return { name, g, face, side, lines: L, accent: new Color(accent), z: 0, x: 0, show: 0, draw: 0, heat: 0 };
  }
  const back = layer("back", 1, LINE, { accent: "#6FE0A6" }), no = layer("no", 3, "#FF97A0", { accent: "#FF5B6B", fill: "#1D1230", fillA: .5, dashed: true }), yes = layer("yes", 3, "#FFFFFF", { fill: "#2F69FF", fillA: 1, depth: SLAB, solid: 1 }), settings = layer("settings", 5, LINE, { accent: "#FFC46B" }), front = layer("front", 7, LINE, { accent: "#66D6FF" });
  const mids = [back, settings, front], all = [...mids, no, yes];
  // The store's own data: three glass drums.
  for (const i of [0, 1, 2]) { const x = (180 + i * 320 - 500) / 1000 * W, y = (340 - 470) / 680 * H, r = .33, h = .34, l = []; for (const z of [0, h / 3, h * 2 / 3, h]) l.push(wire(circle(x, y, r), z, LINE, 2, z === h ? 1.6 : 1, { opacity: z === h ? .95 : .4 })); for (const a of [.35, 3.49]) l.push(wire([[x + r * Math.cos(a), y + r * Math.sin(a), 0], [x + r * Math.cos(a), y + r * Math.sin(a), h]], 0, LINE, 2, 1, { opacity: .7 })); back.lines.push(...l); back.g.add(...l); }
  const add = { blending: AdditiveBlending, side: DoubleSide }, up = new Mesh(strip(0, 1), mat(RAY, { tone: C(BLUE), show: U(0) }, add)), down = new Mesh(strip(0, -1), mat(RAY, { tone: C(BLUE), show: U(0) }, add)), glow = new Mesh(new PlaneGeometry(8.5, 7), mat(GLOW, { tone: C("#2A62FF"), show: U(0) }, add)); up.renderOrder = 4; down.renderOrder = 2.8; glow.renderOrder = 2.7; spin.add(up, down, glow);
  const floor = new Mesh(new PlaneGeometry(13, 13), mat(FLOOR, { map: U(null), tone: C("#7F97D8"), hot: C("#5C8BFF"), show: U(0), lit: U(0), wave: U(0) })); floor.renderOrder = 0; spin.add(floor);
  // Dust in the light.
  const N = 90, dp = new Float32Array(N * 3), ds = new Float32Array(N); for (let i = 0; i < N; i++) { const r = (k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return s - Math.floor(s); }; dp.set([(r(1) - .5) * 7, (r(2) - .5) * 5.5, r(3)], i * 3); ds[i] = .4 + r(4); }
  const dg = new BufferGeometry(); dg.setAttribute("position", new BufferAttribute(dp, 3)); dg.setAttribute("s", new BufferAttribute(ds, 1));
  const dust = new Points(dg, new ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending, uniforms: { time: clock, show: U(0), px: U(1), tone: C("#8FB0FF") }, vertexShader: "attribute float s; uniform float time, px; varying float a; void main(){ float t=fract(position.z+time*.022*s); a=sin(t*3.1416)*s; gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,-2.6+t*5.4,1.); gl_PointSize=px*(1.4+s*1.6); }", fragmentShader: `uniform vec3 tone; uniform float show; varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(tone,smoothstep(1.,.2,r)*a*show);${COL}` })); dust.frustumCulled = false; dust.renderOrder = 10; spin.add(dust);

  // Signals climb from the store's data, through the app.
  const PATHS = [[-1.28, -.86], [-.35, -.98], [.62, -.92], [1.36, -.66]], beams = PATHS.map(([x, y]) => { const l = wire([[x, y, 0], [x, y, 1]], 0, "#8FB0FF", .5, 1, { opacity: .22 }); spin.add(l); return l; });
  const dotG = new PlaneGeometry(.26, .26), dots = [...Array(8)].map((_, i) => { const m = new Mesh(dotG, mat(DOT, { tone: C("#BFD2FF"), show: U(0) }, { vertexShader: "varying vec2 u; void main(){u=uv; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.); p.xy+=position.xy*length(modelMatrix[0].xyz); gl_Position=projectionMatrix*p;}" })); m.path = i % 4; m.off = i / 8 + (i % 4) * .07; spin.add(m); return m; });

  const Z = [{ front: .24, settings: .02, back: -.42, mid: -.2 }, { front: 1.5, settings: .52, back: -1.5, mid: -.5 }, { front: 1.66, settings: .68, back: -1.62, mid: -.5 }, { front: 1.78, settings: .8, back: -1.7, mid: -.42 }];
  const POSE = [{ tilt: .98, turn: .62, zoom: 1.12 }, { tilt: 1.03, turn: .47, zoom: .97 }, { tilt: 1.04, turn: .43, zoom: .96 }, { tilt: 1.03, turn: .5, zoom: .97 }], cur = { ...POSE[0], turn: 1.1, zoom: .96 };
  let step = 0, since = 0, kind, on = false, ready = false, raf = 0, last = 0, tx = 0, ty = 0, px = 0, py = 0, scale = 1, live = 0, lit = 0, closing = false;
  const v = new Vector3(), spot = {}, hot = new Color("#FF5B6B"), cool = new Color("#BFD2FF"), bright = new Color("#6FA0FF"), DROP = .75;
  const put = (l, e, z, show, x = 0, rate = 4.4) => { l.z += (z - l.z) * e(rate); l.x += (x - l.x) * e(rate); l.show += (show - l.show) * e(show ? 7 : 5); l.g.position.set(l.x, 0, l.z); l.g.visible = l.show > .01; };
  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; since += dt * PACE; clock.value += dt; const e = (r) => (still ? 1 : 1 - Math.exp(-dt * PACE * r)), z = Z[step];
    const fixed = step === 3 && (still || since > DROP), after = since - DROP; lit += ((fixed ? 1 + (still ? 0 : 1.1 * Math.exp(-after * 2)) : closing && since < .8 ? .7 : 0) - lit) * e(fixed ? 9 : 3);
    mids.forEach((l, i) => {
      const mine = i * .55; if (step !== 1 || since > i * .1) put(l, e, z[l.name], 1); l.draw += (1.15 - l.draw) * e(since > i * .16 || step ? 2.2 : 0);
      const warm = step === 1 && !still && since > .5 + mine ? Math.max(0, 1 - (since - .5 - mine) / 1.5) : 0; l.heat += (warm - l.heat) * e(8); // its colour, once
    });
    put(no, e, z.mid, step === 2 && (still || since > .3) ? 1 : 0, 0, 6); no.draw += ((no.show > .3 ? 1.15 : 0) - no.draw) * e(3.4); no.heat += ((step === 2 ? Math.max(0, 1 - since / 2.4) : 0) - no.heat) * e(8);
    put(yes, e, z.mid, step === 3 || (closing && since < .7) ? 1 : 0, step === 3 || closing ? 0 : 5, 4.8); yes.draw += ((step === 3 || closing ? 1.15 : 0) - yes.draw) * e(3);
    for (const l of all) {
      const f = l.face.material.uniforms, dim = mids.includes(l) ? [1, 1, .72, .94][step] : 1; l.dim = (l.dim ?? 1) + (dim - (l.dim ?? 1)) * e(4); f.show.value = l.show * (.35 + .65 * l.dim); f.draw.value = l.draw; f.heat.value = l.heat; f.lit.value = mids.includes(l) ? lit * (l === front ? .45 : .8) : 0; l.side.material.uniforms.show.value = l.show * l.dim;
      const p = Math.min(1, l.draw / 1.1); l.lines.forEach((w) => { w.geometry.instanceCount = Math.max(0, Math.ceil(w.full * p)); w.material.color.copy(w.home).lerp(l.accent, l.heat); w.material.opacity = w.base * l.show * l.dim; });
    }
    up.position.set(yes.x, 0, yes.z); down.position.set(yes.x, 0, yes.z - SLAB); glow.position.set(yes.x, 0, yes.z - .1); up.scale.z = Math.max(.01, settings.z - yes.z + .25); down.scale.z = Math.max(.01, yes.z - back.z - SLAB + .2);
    up.material.uniforms.show.value = .42 * lit * yes.show; down.material.uniforms.show.value = .28 * lit * yes.show; glow.material.uniforms.show.value = .34 * Math.min(1.4, lit + .25) * yes.show;
    const g = POSE[step]; for (const a in cur) cur[a] += (g[a] - cur[a]) * e(1.9); px += (tx - px) * e(3); py += (ty - py) * e(3);
    root.rotation.x = -cur.tilt + py * .08; spin.rotation.z = cur.turn + px * .2 + (still ? 0 : Math.sin(clock.value * .35) * .035); root.scale.setScalar(cur.zoom * scale);
    const fu = floor.material.uniforms; floor.position.z = back.z - .55; fu.show.value += (1 - fu.show.value) * e(1.4); fu.lit.value = Math.min(1, lit); fu.wave.value = step === 3 && !still && after > 0 ? Math.min(1, after / 1.5) : 0; dust.material.uniforms.show.value = still ? 0 : .16 + .4 * Math.min(1, lit);
    live += ((step ? 1 : 0) - live) * e(3); const lo = back.z, block = step === 2, hi = block ? no.z : front.z;
    beams.forEach((b) => { b.position.z = lo; b.scale.z = Math.max(.01, hi - lo); b.material.opacity = .22 * live; });
    dots.forEach((m) => { const u = m.material.uniforms, t = (clock.value * (block ? .85 : .55) + m.off) % 1, p = PATHS[m.path], near = block ? Math.max(0, (t - .72) / .28) : 0; m.position.set(p[0], p[1], lo + (hi - lo) * t); m.renderOrder = m.position.z > front.z - .02 ? 9 : m.position.z > settings.z ? 6.5 : m.position.z > z.mid ? 4.5 : 2.5; u.tone.value.copy(cool).lerp(hot, near); if (step === 3 && m.position.z > yes.z) u.tone.value.copy(bright); m.scale.setScalar(1 + near); u.show.value = live * Math.min(1, t * 8) * (block ? 1 - Math.max(0, (t - .93) / .07) : Math.min(1, (1 - t) * 9)) * (step === 1 ? .7 : 1); });
    gl.render(scene, cam);
    for (const l of all) { v.set(W / 2, -H / 2 + .22, 0); l.g.localToWorld(v); v.project(cam); spot[l.name] = [(v.x + 1) / 2, (1 - v.y) / 2]; }
    v.set(-W / 2 + .5, H / 2, 0); front.g.localToWorld(v); v.project(cam); spot.done = [(v.x + 1) / 2, (1 - v.y) / 2];
    onFrame?.(spot); if (on && !still) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (on && ready && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const size = new Vector2();
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const dpr = Math.min(devicePixelRatio || 1, 2); gl.setPixelRatio(dpr); dust.material.uniforms.px.value = dpr; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); gl.getSize(size); wires.forEach((l) => l.material.resolution.copy(size)); const view = 42 * Math.tan(19 * Math.PI / 360); scale = Math.min(view / 6.7, view * cam.aspect / (innerWidth < 960 ? 6.1 : 6.3)); root.position.x = innerWidth < 960 ? -view * cam.aspect * .195 : -.62; root.position.y = -.12; wake(); }
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(([x]) => { on = x.isIntersecting; if (on) wake(); else { cancelAnimationFrame(raf); raf = 0; } }).observe(canvas);
  addEventListener("pointermove", (x) => { if (x.pointerType === "mouse") { tx = x.clientX / innerWidth * 2 - 1; ty = x.clientY / innerHeight * 2 - 1; } }, { passive: true });
  const dress = (l, k) => { l.face.material.uniforms.map.value = tex[k]; };
  // A new app: its lines are drawn again over the same plates.
  const setCase = async (k) => { if (kind === k) return; kind = k; await loadCase(k); if (kind !== k) return; for (const l of mids) { dress(l, `${k}_${l.name}`); l.draw = still ? 1.15 : 0; } wake(); };
  const loaded = Promise.all([loadCase(cases[0]), load("grid")]).then(() => { floor.material.uniforms.map.value = tex.grid; ready = true; wake(); setTimeout(() => cases.slice(1).reduce((p, k) => p.then(() => loadCase(k)), Promise.resolve()), 1500); });
  return { loaded, go(n, k) { closing = n === 0 && step === 3 && yes.show > .5; step = n; since = 0; setCase(k); if (n > 1) loadCase(k).then(() => { dress(no, `${k}_part`); dress(yes, `${k}_part`); }); if (n === 2) { no.z = Z[2].mid; no.draw = 0; } if (n === 3) { yes.x = 5; yes.show = 0; yes.z = Z[3].mid; yes.draw = 0; } wake(); } };
}
