// Procedural BIM tower: grid, slabs, columns, facade fins, MEP runs and clash markers.
// Each layer is one LineSegments object ordered bottom-up, so "building" it is just a drawRange.
import * as THREE from "three";

const LEVELS = 18;
const PODIUM = 3;
const H = 0.82;
const THEMES = {
  dark: { bg: 0x091017, line: 0xe8edf0, struct: 0x9aa6b1, mep: 0x3dc6a6, accent: 0xff6b3d, grid: 0x2a3541 },
  light: { bg: 0xf3f4f1, line: 0x1d2a36, struct: 0x56616c, mep: 0x0a7462, accent: 0xd9480f, grid: 0xc3c9c6 },
};

// superellipse plan point
const se = (t, a, b, n) => {
  const c = Math.cos(t), s = Math.sin(t);
  return [a * Math.sign(c) * Math.abs(c) ** (2 / n), b * Math.sign(s) * Math.abs(s) ** (2 / n)];
};
// podium: wide, near-rectangular, no twist. tower: soft superellipse with a slight belly and a twist.
const twist = (i) => ((i - PODIUM) / (LEVELS - PODIUM)) * 0.5;
function planPt(i, t, k = 1, y = i * H, podium = i < PODIUM) {
  const s = podium ? 1.6 : 1 + 0.07 * Math.sin(((i - PODIUM) / (LEVELS - PODIUM)) * Math.PI);
  const [x, z] = se(t, 4.4 * s * k, 2.8 * s * k, podium ? 9 : 4.2);
  const r = podium ? 0 : twist(Math.max(i, PODIUM));
  return new THREE.Vector3(x * Math.cos(r) - z * Math.sin(r), y, x * Math.sin(r) + z * Math.cos(r));
}

function segs(pairs, color, opacity) {
  const g = new THREE.BufferGeometry();
  const arr = new Float32Array(pairs.length * 6);
  pairs.forEach(([a, b], i) => arr.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6));
  g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, fog: true });
  const l = new THREE.LineSegments(g, m);
  l.userData.count = pairs.length * 2;
  return l;
}

export function createModel(canvas, theme = "dark") {
  const C = THEMES[theme];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(C.bg, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.bg, 34, 92);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  const root = new THREE.Group();
  scene.add(root);

  /* grid: structural axes with bubbles at the ends */
  const grid = [];
  const gx = [-7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2], gz = [-4.8, -2.4, 0, 2.4, 4.8];
  gx.forEach((x) => grid.push([new THREE.Vector3(x, 0, -9), new THREE.Vector3(x, 0, 9)]));
  gz.forEach((z) => grid.push([new THREE.Vector3(-12, 0, z), new THREE.Vector3(12, 0, z)]));
  const bubble = (cx, cz) => { for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2, b = ((k + 1) / 20) * Math.PI * 2; grid.push([new THREE.Vector3(cx + Math.cos(a) * 0.45, 0, cz + Math.sin(a) * 0.45), new THREE.Vector3(cx + Math.cos(b) * 0.45, 0, cz + Math.sin(b) * 0.45)]); } };
  gx.forEach((x) => { bubble(x, -9.45); bubble(x, 9.45); });
  gz.forEach((z) => { bubble(-12.45, z); bubble(12.45, z); });
  const gridL = segs(grid, C.grid, 0.9);

  /* slabs: podium plates, then tower plates; core outline on every level */
  const N = 120, slabs = [], cores = [];
  for (let i = 0; i <= LEVELS; i++) {
    for (let k = 0; k < N; k++) {
      const t0 = (k / N) * Math.PI * 2, t1 = ((k + 1) / N) * Math.PI * 2;
      if (i <= PODIUM) slabs.push([planPt(i, t0, 1, i * H, true), planPt(i, t1, 1, i * H, true)]);
      if (i >= PODIUM) slabs.push([planPt(i, t0, 1, i * H, false), planPt(i, t1, 1, i * H, false)]);
      if (k % 3 === 0) cores.push([planPt(i, t0, 0.26, i * H, false), planPt(i, t0 + (Math.PI * 2 * 3) / N, 0.26, i * H, false)]);
    }
  }
  const slabL = segs(slabs, C.line, 0.85);
  const coreL = segs(cores, C.struct, 0.55);

  /* columns: tower ring runs full height, podium ring for the base, four core columns */
  const COLS = 18, cols = [];
  const col = (i, t, k, podium) => cols.push([planPt(i, t, k, i * H, podium), planPt(i + 1, t, k, (i + 1) * H, podium)]);
  for (let i = 0; i < LEVELS; i++) {
    for (let c = 0; c < COLS; c++) col(i, (c / COLS) * Math.PI * 2 + 0.09, 0.8, false);
    for (let c = 0; c < 4; c++) col(i, (c / 4) * Math.PI * 2 + Math.PI / 4, 0.26, false);
    if (i < PODIUM) for (let c = 0; c < 24; c++) col(i, (c / 24) * Math.PI * 2, 0.9, true);
  }
  cols.sort((a, b) => a[0].y - b[0].y);
  const colL = segs(cols, C.struct, 0.9);

  /* facade fins (a nod to the blinds and louvre work); coarser mullions on the podium */
  const fins = [];
  for (let i = 0; i < LEVELS; i++) {
    const podium = i < PODIUM, F = podium ? 90 : 150;
    for (let f = 0; f < F; f++) {
      const t = (f / F) * Math.PI * 2;
      fins.push([planPt(i, t, 1.02, i * H + 0.05, podium), planPt(i, t, 1.02, (i + 1) * H - 0.05, podium)]);
    }
  }
  const finL = segs(fins, C.line, 0.32);

  /* MEP: ceiling loop + radial branches per level, risers through the core */
  const mep = [], M = 72;
  for (let i = 0; i < LEVELS; i++) {
    const y = i * H + H * 0.78;
    for (let k = 0; k < M; k++) {
      const t0 = (k / M) * Math.PI * 2, t1 = ((k + 1) / M) * Math.PI * 2;
      mep.push([planPt(i, t0, 0.55, y, false), planPt(i, t1, 0.55, y, false)]);
    }
    for (let b = 0; b < 8; b++) {
      const t = (b / 8) * Math.PI * 2 + 0.2;
      mep.push([planPt(i, t, 0.27, y, false), planPt(i, t, 0.92, y, false)]);
    }
  }
  for (let i = 0; i < LEVELS; i++) for (let r = 0; r < 3; r++) {
    const t = (r / 3) * Math.PI * 2 + 1;
    mep.push([planPt(i, t, 0.2, i * H, false), planPt(i + 1, t, 0.2, (i + 1) * H, false)]);
  }
  mep.sort((a, b) => a[0].y - b[0].y);
  const mepL = segs(mep, C.mep, 0.95);

  /* clash markers where branches cross the column ring */
  const clashes = new THREE.Group();
  const octa = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.26));
  const ring = new THREE.EdgesGeometry(new THREE.CircleGeometry(0.5, 28));
  const clashMat = new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0, depthWrite: false });
  [[2, 1], [4, 3], [5, 6], [7, 0], [8, 4], [10, 2], [11, 5], [12, 7], [13, 1], [6, 2], [3, 5], [9, 6]].forEach(([lvl, b]) => {
    const t = (b / 8) * Math.PI * 2 + 0.2;
    const p = planPt(lvl + 3, t, 0.8, (lvl + 3) * H + H * 0.78, false);
    const g = new THREE.Group();
    g.position.copy(p);
    g.add(new THREE.LineSegments(octa, clashMat));
    const r = new THREE.LineSegments(ring, clashMat);
    r.userData.ring = true;
    g.add(r);
    g.userData.phase = Math.random() * Math.PI * 2;
    clashes.add(g);
  });

  root.add(gridL, slabL, coreL, colL, finL, mepL, clashes);
  root.position.y = 0;

  /* animatable state */
  const state = { grow: 0, slab: 1, core: 1, cols: 1, fins: 1, mep: 0, mepGrow: 0, clash: 0, grid: 1 };
  const cam = { px: 26, py: 11, pz: 32, tx: 0, ty: 6.6, tz: 0 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let view = { x: 0, y: 0 };
  let w = 1, h = 1;

  const range = (l, p) => l.geometry.setDrawRange(0, Math.floor((l.userData.count * Math.min(1, Math.max(0, p))) / 2) * 2);
  const target = new THREE.Vector3();

  function render(time = 0) {
    range(slabL, state.grow);
    range(coreL, state.grow);
    range(colL, state.grow * 1.04 - 0.04);
    range(finL, state.grow * 1.1 - 0.1);
    range(mepL, state.mepGrow);
    range(gridL, Math.min(1, state.grow * 2.5));
    slabL.material.opacity = 0.85 * state.slab;
    coreL.material.opacity = 0.55 * state.core;
    colL.material.opacity = 0.9 * state.cols;
    finL.material.opacity = 0.32 * state.fins;
    mepL.material.opacity = 0.95 * state.mep;
    gridL.material.opacity = 0.9 * state.grid;
    clashMat.opacity = state.clash;
    clashes.children.forEach((g, i) => {
      const s = state.clash * (1 + 0.18 * Math.sin(time * 3 + g.userData.phase));
      g.scale.setScalar(Math.max(0.001, s));
      g.children[1].lookAt(camera.position);
      g.children[0].rotation.y = time * 0.8 + i;
    });
    root.rotation.y = Math.sin(time * 0.12) * 0.07;

    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;
    camera.position.set(cam.px + pointer.sx * 2, cam.py - pointer.sy * 1.2, cam.pz);
    target.set(cam.tx, cam.ty, cam.tz);
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    w = r.width; h = r.height;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = w < 900;
    camera.fov = narrow ? 46 : 34;
    view = narrow ? { x: 0, y: h * 0.12 } : { x: -w * 0.19, y: 0 };
    camera.setViewOffset(w, h, view.x, view.y, w, h);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas.parentElement);
  resize();

  addEventListener("pointermove", (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; }, { passive: true });

  function setTheme(name) {
    const T = THEMES[name];
    renderer.setClearColor(T.bg, 1);
    scene.fog.color.setHex(T.bg);
    [[gridL, "grid"], [slabL, "line"], [coreL, "struct"], [colL, "struct"], [finL, "line"], [mepL, "mep"]].forEach(([l, k]) => l.material.color.setHex(T[k]));
    clashMat.color.setHex(T.accent);
  }

  return { state, cam, render, renderer, setTheme };
}
