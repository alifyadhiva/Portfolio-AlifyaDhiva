import * as THREE from "three";

/**
 * The site's centrepiece: a cut block of ground with an open pit in it.
 * Everything is generated from noise functions, so there is no model file to download.
 * The four layers follow a nickel laterite profile: overburden, limonite, saprolite, bedrock.
 */

export type View = {
  az: number; el: number; dist: number;
  tx: number; ty: number; tz: number;
  /** screen offset of the object, as a fraction of the viewport */
  ox: number; oy: number;
  /** 0 closed, 1 layers lifted apart */
  ex: number;
  /** 0 ground, 1 block model */
  md: number;
  /** portrait only: the strip of screen (px) the object must stay inside, and its height in scene units (0 = may bleed) */
  ft: number; fb: number; hu: number;
};

const S = 10; // footprint
const H = S / 2;
const BASE = -4.4;
const PIT = { x: 0.5, z: 0.35, r0: 0.75, r1: 3.75, depth: 2.75, bench: 0.34 };
const LIFT = [3.5, 1.95, 0.5, -0.75];
const GROW = 0.07; // how much the highlighted layer slides out

/* ---------- noise ---------- */
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const f = (t: number) => t * t * (3 - 2 * t);
  const u = f(x - xi), v = f(y - yi);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + noise(x * 4.3, y * 4.3 + 9) * 0.15;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ---------- ground ---------- */
const topo = (x: number, z: number) => (fbm(x * 0.32 + 4, z * 0.32 + 11) - 0.45) * 1.5;
const rim = (a: number) => PIT.r1 * (0.92 + 0.08 * Math.sin(a * 2 + 0.6) + 0.05 * Math.sin(a * 3 + 2));

/** Pit depth below the original ground. Benches spiral, so the flat part of each one is also the haul road. */
function pitDepth(x: number, z: number) {
  const dx = x - PIT.x, dz = z - PIT.z;
  const a = Math.atan2(dz, dx);
  const r = Math.hypot(dx, dz);
  const R = rim(a);
  if (r > R + 0.3) return 0;
  const D = (PIT.depth * (R - r)) / (R - PIT.r0);
  const turn = a / (Math.PI * 2);
  const k = D / PIT.bench + turn;
  const q = Math.floor(k);
  const d = PIT.bench * (q + smooth(0.58, 1, k - q) - turn);
  return clamp(d, 0, PIT.depth);
}
export const surface = (x: number, z: number) => topo(x, z) - pitDepth(x, z);

const wob = (x: number, z: number, s: number) => (noise(x * 0.5 + s, z * 0.5 - s) - 0.5) * 0.34;
const contacts = [
  (x: number, z: number) => topo(x, z) * 0.85 - 0.42 + wob(x, z, 3),
  (x: number, z: number) => topo(x, z) * 0.55 - 1.35 + wob(x, z, 17),
  (x: number, z: number) => topo(x, z) * 0.3 - 2.45 + wob(x, z, 31) * 1.6,
];

function layerGeometry(top: (x: number, z: number) => number, bot: (x: number, z: number) => number, n: number) {
  const w = n + 1;
  // surface vertices first, then wall vertices of their own so the block keeps crisp edges
  const pos: number[] = [];
  const bots = new Float32Array(w * w);
  const thick = new Float32Array(w * w);
  for (let j = 0; j < w; j++)
    for (let i = 0; i < w; i++) {
      const x = -H + (S * i) / n, z = -H + (S * j) / n;
      const t = top(x, z), b = Math.min(t, bot(x, z));
      const v = j * w + i;
      thick[v] = t - b;
      bots[v] = b;
      pos.push(x, t, z);
    }
  const idx: number[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = j * w + i, b = a + 1, c = a + w, d = c + 1;
      if (Math.max(thick[a], thick[b], thick[c], thick[d]) < 1e-4) continue;
      const y = (v: number) => pos[v * 3 + 1];
      // split each cell along its flatter diagonal, which keeps bench edges clean
      if (Math.abs(y(a) - y(d)) < Math.abs(y(b) - y(c))) idx.push(a, c, d, a, d, b);
      else idx.push(a, c, b, b, c, d);
      // no underside: the camera never goes below the block
    }
  const wall = (a: number, b: number) => {
    if (Math.max(thick[a], thick[b]) < 1e-4) return;
    const s = pos.length / 3;
    for (const v of [a, b]) {
      const x = pos[v * 3], z = pos[v * 3 + 2];
      pos.push(x, pos[v * 3 + 1], z, x, bots[v], z);
    }
    idx.push(s, s + 2, s + 1, s + 2, s + 3, s + 1);
  };
  for (let i = 0; i < n; i++) {
    wall(i, i + 1);
    wall(n * w + i + 1, n * w + i);
    wall((i + 1) * w, i * w);
    wall(i * w + n, (i + 1) * w + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------- material: strata, grain, contour lines and a pixel dissolve ---------- */
const GLSL_COMMON = `
varying vec3 vObj;
uniform float uCut;
uniform float uDim;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
`;
type Dissolve = THREE.MeshStandardMaterial & { cut: { value: number }; dim: { value: number } };
function ground(color: string, second: string, opts: { bands?: number; contours?: boolean; instanced?: boolean } = {}): Dissolve {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0, side: THREE.DoubleSide }) as Dissolve;
  m.cut = { value: 0 };
  m.dim = { value: 0 };
  const alt = new THREE.Color(second);
  m.onBeforeCompile = (s) => {
    s.uniforms.uCut = m.cut;
    s.uniforms.uDim = m.dim;
    s.uniforms.uAlt = { value: alt };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 uAlt;\n${GLSL_COMMON}`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        if (uCut > 0.001 && h2(floor(gl_FragCoord.xy / 9.0)) < uCut * 1.02) discard;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        ${opts.instanced ? "" : `
        float wave = sin(vObj.x * 0.9) * 0.10 + sin(vObj.z * 1.3 + 1.0) * 0.08;
        float band = fract((vObj.y + wave) * ${(opts.bands ?? 3).toFixed(1)});
        float hard = smoothstep(0.0, 0.06, band) * (1.0 - smoothstep(0.52, 0.58, band));
        diffuseColor.rgb = mix(diffuseColor.rgb, uAlt, hard * 0.55);
        diffuseColor.rgb *= 0.9 + 0.2 * h3(floor(vObj * 11.0));`}
        ${opts.contours ? `
        float lv = vObj.y / 0.17;
        float cl = abs(fract(lv - 0.5) - 0.5) / max(fwidth(lv), 1e-4);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 0.88), (1.0 - clamp(cl, 0.0, 1.0)) * 0.34 * step(fwidth(lv), 0.6));` : ""}
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.77, 0.73), uDim * 0.82);`);
  };
  m.customProgramCacheKey = () => JSON.stringify(opts);
  return m;
}

export type Mine = {
  resize(w: number, h: number): void;
  render(v: View, t: number, night: number, focus: number[]): void;
  /** screen position of a layer's left or right corner */
  corner(layer: number, side: "left" | "right"): { x: number; y: number };
  dispose(): void;
};

export function createMine(canvas: HTMLCanvasElement, small: boolean): Mine {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, 1, 1, 160);

  const hemi = new THREE.HemisphereLight("#ffffff", "#5a5148", 1.25);
  const key = new THREE.DirectionalLight("#fff3e2", 3.1);
  const back = new THREE.DirectionalLight("#ff6a2b", 0);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  scene.add(hemi, key, key.target, back, back.target);

  /* layers */
  const n = small ? 150 : 300;
  const tops = [surface, ...contacts.map((c) => (x: number, z: number) => Math.min(surface(x, z), c(x, z)))];
  const mats = [
    ground("#6d7d4c", "#7f6a45", { bands: 2.2, contours: true }),
    ground("#a8431f", "#c9682f", { bands: 3.4 }),
    ground("#cf9a48", "#a9a765", { bands: 2.8 }),
    ground("#3a4a47", "#50625c", { bands: 1.7 }),
  ];
  const layers = mats.map((m, i) => {
    const mesh = new THREE.Mesh(layerGeometry(tops[i], i < 3 ? contacts[i] : () => BASE, n), m);
    mesh.castShadow = mesh.receiveShadow = true;
    const g = new THREE.Group();
    g.add(mesh);
    scene.add(g);
    return g;
  });

  /* trees: they give the block its scale */
  const treeMat = new THREE.MeshStandardMaterial({ color: "#3f5a38", roughness: 1, flatShading: true });
  const treeInk = treeMat.color.clone(), ghost = new THREE.Color(0.74, 0.77, 0.73);
  const spots: THREE.Matrix4[] = [];
  for (let i = 0; i < 1500 && spots.length < 420; i++) {
    const x = (hash(i, 1) - 0.5) * (S - 0.3), z = (hash(i, 2) - 0.5) * (S - 0.3);
    const a = Math.atan2(z - PIT.z, x - PIT.x);
    if (Math.hypot(x - PIT.x, z - PIT.z) < rim(a) + 0.35 || noise(x * 0.9 + 20, z * 0.9) < 0.42) continue;
    const s = 0.6 + hash(i, 3) * 0.8;
    spots.push(new THREE.Matrix4().compose(new THREE.Vector3(x, surface(x, z) + 0.11 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)));
  }
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.075, 0.24, 5), treeMat, spots.length);
  spots.forEach((m, i) => trees.setMatrixAt(i, m));
  trees.castShadow = true;
  layers[0].add(trees);

  /* block model: one cube per block of saprolite, coloured by grade */
  const B = 0.42;
  const grades = ["#cdd3cb", "#a9cfa9", "#4fb07c", "#0f8f61", "#f04d12"].map((c) => new THREE.Color(c));
  const blocks: { p: THREE.Vector3; c: THREE.Color }[] = [];
  for (let x = -H + B / 2; x < H; x += B)
    for (let z = -H + B / 2; z < H; z += B)
      for (let y = -4; y < 0.6; y += B) {
        const hi = Math.min(contacts[1](x, z), surface(x, z)), lo = contacts[2](x, z);
        if (y > hi || y < lo - B * 0.3) continue;
        const g = fbm(x * 0.42 + 40, z * 0.42 + 8) * 0.8 + noise(x * 1.4, y * 2 + z * 1.4) * 0.34;
        blocks.push({ p: new THREE.Vector3(x, y, z), c: grades[g > 0.77 ? 4 : g > 0.64 ? 3 : g > 0.54 ? 2 : g > 0.42 ? 1 : 0] });
      }
  const blockMat = ground("#ffffff", "#ffffff", { instanced: true });
  const model = new THREE.InstancedMesh(new THREE.BoxGeometry(B * 0.93, B * 0.93, B * 0.93), blockMat, blocks.length);
  const mtx = new THREE.Matrix4();
  blocks.forEach((b, i) => { model.setMatrixAt(i, mtx.makeTranslation(b.p)); model.setColorAt(i, b.c); });
  model.castShadow = model.receiveShadow = true;
  scene.add(model);

  /* drill holes */
  const holes = new THREE.Group();
  const holeMat = new THREE.MeshStandardMaterial({ color: "#e9ece8", roughness: 0.5 });
  const capMat = new THREE.MeshStandardMaterial({ color: "#f04d12", roughness: 0.6 });
  const rod = new THREE.CylinderGeometry(0.03, 0.03, 1, 8), cap = new THREE.CylinderGeometry(0.075, 0.075, 0.09, 12);
  for (const [x, z] of [[-4.1, -4], [-4.2, -1.4], [-4.1, 1.6], [-3.9, 4.1], [-1, 4.3], [2, 4.4], [4.3, 3.9], [4.5, 0.6], [4.3, -2.6], [3.6, -4.3], [0.6, -4.2], [-1.9, -4.3]]) {
    const y = topo(x, z) + 0.3, len = y - BASE - 0.4;
    const r = new THREE.Mesh(rod, holeMat), c = new THREE.Mesh(cap, capMat);
    r.scale.y = len; r.position.set(x, y - len / 2, z); c.position.set(x, y, z);
    r.castShadow = true;
    holes.add(r, c);
  }
  scene.add(holes);

  /* haul trucks on the spiral */
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z); b.castShadow = true;
    return b;
  };
  const orange = new THREE.MeshStandardMaterial({ color: "#f4590f", roughness: 0.55 });
  const dark = new THREE.MeshStandardMaterial({ color: "#1b2422", roughness: 0.8 });
  const truck = () => {
    const g = new THREE.Group();
    const bed = box(0.13, 0.07, 0.2, orange, 0, 0.125, -0.035);
    bed.rotation.x = 0.12;
    g.add(bed, box(0.12, 0.06, 0.07, orange, 0, 0.1, 0.12), box(0.1, 0.03, 0.27, dark, 0, 0.065, 0));
    for (const x of [-0.065, 0.065]) for (const z of [-0.09, 0.1]) g.add(box(0.035, 0.07, 0.07, dark, x, 0.035, z));
    g.scale.setScalar(1.25);
    return g;
  };
  const TURNS = Math.floor(PIT.depth / PIT.bench) - 1;
  const road = (u: number, out: THREE.Vector3) => {
    // u in 0..1 runs from the rim to the pit floor
    const a = -Math.PI + u * TURNS * Math.PI * 2;
    const wrapped = a - Math.PI * 2 * Math.floor((a + Math.PI) / (Math.PI * 2));
    const lap = Math.floor((a + Math.PI) / (Math.PI * 2));
    // stay on the flat of the bench: k = lap + 1.36, and D = (k - turn) * bench
    const D = (lap + 1.36 - wrapped / (Math.PI * 2)) * PIT.bench;
    const R = rim(wrapped), r = R - (D / PIT.depth) * (R - PIT.r0);
    const x = PIT.x + Math.cos(wrapped) * r, z = PIT.z + Math.sin(wrapped) * r;
    return out.set(x, surface(x, z), z);
  };
  const trucks = [0.04, 0.22, 0.4, 0.58, 0.76, 0.93].map((u0, i) => ({ g: truck(), u0, dir: i % 2 ? -1 : 1 }));
  trucks.forEach((t) => scene.add(t.g));

  /* drill rig on the rim */
  const rig = new THREE.Group();
  rig.add(box(0.34, 0.12, 0.5, orange, 0, 0.14, 0), box(0.4, 0.09, 0.44, dark, 0, 0.045, 0), box(0.16, 0.16, 0.16, dark, 0.05, 0.28, -0.14));
  for (const [x, z] of [[-0.05, 0.24], [0.05, 0.24], [-0.05, 0.34], [0.05, 0.34]]) rig.add(box(0.014, 1.15, 0.014, holeMat, x, 0.6, z));
  for (let y = 0.12; y < 1.15; y += 0.14) rig.add(box(0.11, 0.012, 0.11, holeMat, 0, y, 0.29));
  rig.position.set(-3.95, surface(-3.95, -2.7), -2.7);
  rig.rotation.y = 2.2;
  layers[0].add(rig);

  let W = 1, Hh = 1;
  const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), v3 = new THREE.Vector3();
  const nightHemi = new THREE.Color("#9fc2ba"), dayHemi = new THREE.Color("#ffffff");

  return {
    resize(w, h) {
      W = w; Hh = h;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
    },
    render(v, t, night, focus) {
      const fit = Math.max(1, (cam.aspect > 1.05 ? 1.7 : 1.12) / cam.aspect);
      const room = v.fb - v.ft;
      const d = Math.max(v.dist * fit, room > 0 ? (Hh * v.hu) / (0.4987 * room) : 0);
      cam.position.set(v.tx + Math.sin(v.az) * Math.cos(v.el) * d, v.ty + Math.sin(v.el) * d, v.tz + Math.cos(v.az) * Math.cos(v.el) * d);
      cam.lookAt(v.tx, v.ty, v.tz);
      cam.setViewOffset(W, Hh, -v.ox * W, -v.oy * Hh, W, Hh);
      cam.updateMatrixWorld();

      key.position.set(v.tx + Math.sin(v.az + 0.95) * 14, 15, v.tz + Math.cos(v.az + 0.95) * 14);
      back.position.set(Math.sin(v.az + 3.7) * 14, 4, Math.cos(v.az + 3.7) * 14);
      key.intensity = 3.1 - night * 0.5;
      back.intensity = night * 2.6;
      hemi.intensity = 1.35 - night * 0.6;
      hemi.color.copy(dayHemi).lerp(nightHemi, night);

      const e = v.ex;
      // focus: one 0..1 weight per layer. Whatever is not in focus fades to a pale ghost.
      const lit = Math.max(...focus);
      layers.forEach((g, i) => {
        g.position.y = LIFT[i] * e;
        g.scale.set(1 + GROW * focus[i], 1, 1 + GROW * focus[i]);
        mats[i].dim.value = lit * (1 - focus[i]);
      });
      treeMat.color.copy(treeInk).lerp(ghost, mats[0].dim.value * 0.82);
      const gone = smooth(0.05, 0.75, v.md);
      for (let i = 0; i < 3; i++) {
        mats[i].cut.value = gone;
        layers[i].visible = gone < 0.995;
        layers[i].children[0].castShadow = gone < 0.4;
      }
      const small2 = 1 - smooth(0, 0.35, v.md);
      trees.scale.setScalar(1); trees.visible = small2 > 0.5; rig.visible = small2 > 0.5;
      const on = smooth(0.2, 0.95, v.md);
      blockMat.cut.value = 1 - on;
      model.visible = on > 0.005;
      model.castShadow = on > 0.6;
      model.position.y = LIFT[3] * e + 0.06;
      holes.position.y = LIFT[3] * e;
      holes.scale.y = 1 + e * 0.62 * (1 - v.md) + e * 0.1 * v.md;
      holes.position.y += -BASE * (holes.scale.y - 1);
      const ts = 1.25 * (1 - smooth(0, 0.06, e));
      for (const tr of trucks) {
        tr.g.visible = ts > 0.01;
        if (!tr.g.visible) continue;
        let u = (tr.u0 + tr.dir * t * 0.006) % 1;
        if (u < 0) u += 1;
        road(u, p0); road(clamp(u + tr.dir * 0.004), p1);
        tr.g.position.copy(p0);
        if (p0.distanceToSquared(p1) > 1e-6) tr.g.lookAt(p1);
        tr.g.scale.setScalar(Math.max(0.001, ts * smooth(0, 0.02, u) * (1 - smooth(0.98, 1, u))));
      }
      renderer.render(scene, cam);
    },
    corner(layer, side) {
      const y = [-0.1, -0.9, -1.9, -3.4][layer] + layers[layer].position.y;
      let best = { x: side === "left" ? Infinity : -Infinity, y: 0 };
      for (const x of [-H, H]) for (const z of [-H, H]) {
        v3.set(x * layers[layer].scale.x, y, z * layers[layer].scale.z).project(cam);
        const sx = ((v3.x + 1) / 2) * W, sy = ((1 - v3.y) / 2) * Hh;
        if (side === "left" ? sx < best.x : sx > best.x) best = { x: sx, y: sy };
      }
      return best;
    },
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose());
      });
      renderer.dispose();
    },
  };
}
