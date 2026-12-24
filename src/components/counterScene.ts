import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

/*
 * The view is a fixed window VIEW units tall, standing at z = 0, with the eye in front of it.
 * Moving the eye shifts the perspective but nothing at z = 0 moves on screen, so every object
 * stays above its own text. The counter top itself is a CSS band (.counter::before in
 * globals.css, same numbers); here it only catches shadows.
 *
 * public/counter/ holds a picture of each object for the time before this loads. After changing a
 * model, take a new picture of it.
 */
const VIEW = 2.9;
const FLOOR = -0.62;
const EYE = { y: 4, z: 12 };
const TOP_DEPTH = 1.3;
const NEAR = 1;
const FAR = 40;
/** How much each object grows when the pinned row brings it to the middle, in the order of `objects` */
const CLOSE_UP = [1, 1.35, 1.75, 1.45, 1.5];

type Spot = [x: number, y: number, z: number];

const paint = (color: string, roughness = 0.5, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

function add(to: THREE.Object3D, shape: THREE.BufferGeometry, look: THREE.Material, at: Spot = [0, 0, 0], turn: Spot = [0, 0, 0]) {
  const mesh = new THREE.Mesh(shape, look);
  mesh.position.set(...at);
  mesh.rotation.set(...turn);
  mesh.castShadow = mesh.receiveShadow = true;
  to.add(mesh);
  return mesh;
}

const box = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 4, r);
const disc = (r: number, h: number) => new THREE.CylinderGeometry(r, r, h, 40);

function cut(outline: THREE.Shape, depth: number, bevel = 0.012) {
  const solid = new THREE.ExtrudeGeometry(outline, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 20,
  });
  return toCreasedNormals(solid.center(), 0.7);
}

/** A flat plate with rounded corners, facing the viewer */
function plate(w: number, h: number, depth: number, r: number) {
  const [x, y] = [w / 2, h / 2];
  const s = new THREE.Shape();
  s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  s.absarc(x - r, -y + r, r, Math.PI * 1.5, Math.PI * 2);
  return cut(s, depth);
}

/** Phone shops: a till with the real Hisbuk screen, and a phone */
function till(screen: THREE.Texture) {
  const g = new THREE.Group();
  const navy = paint('#14254a', 0.42);
  const steel = paint('#cfd8e6', 0.3, 0.7);

  add(g, box(1.84, 0.34, 1.2, 0.035), navy, [-0.34, 0.17, -0.1]);
  add(g, box(1.72, 0.22, 0.04, 0.015), paint('#1e3566', 0.4), [-0.34, 0.17, 0.5]);
  add(g, disc(0.035, 0.03), steel, [-0.34, 0.19, 0.53], [Math.PI / 2, 0, 0]);
  add(g, box(0.34, 0.5, 0.1, 0.03), steel, [-0.34, 0.5, -0.2], [-0.16, 0, 0]);

  const display = new THREE.Group();
  add(display, plate(2.12, 1.36, 0.08, 0.07), navy);
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 1.25),
    new THREE.MeshBasicMaterial({ map: screen, toneMapped: false }),
  );
  glass.position.z = 0.043;
  display.add(glass);
  display.position.set(-0.34, 1.2, 0.02);
  display.rotation.x = -0.15;
  g.add(display);

  const phone = new THREE.Group();
  const blue = paint('#3f8fce', 0.6);
  const lens = new THREE.MeshBasicMaterial({ color: '#0b1220' });
  add(phone, plate(0.5, 1.02, 0.065, 0.09), blue);
  add(phone, plate(0.26, 0.26, 0.03, 0.07), blue, [-0.08, 0.34, 0.045]);
  for (const [x, y] of [[-0.135, 0.395], [-0.025, 0.395], [-0.135, 0.285]]) {
    add(phone, disc(0.043, 0.03), lens, [x, y, 0.062], [Math.PI / 2, 0, 0]);
  }
  phone.position.set(1.12, 0.53, 0.4);
  phone.rotation.set(-0.24, -0.3, 0);
  g.add(phone);
  add(g, box(0.42, 0.07, 0.4, 0.025), steel, [1.12, 0.035, 0.42], [0, -0.3, 0]);
  return g;
}

/** Wholesale: cartons */
function cartons() {
  const g = new THREE.Group();
  const card = paint('#bd8a55', 0.9);
  const tape = paint('#ecd2a4', 0.45);
  const white = paint('#ffffff', 0.7);
  const black = paint('#1a1613', 0.8);

  const carton = (w: number, h: number, d: number, at: Spot, turn: number) => {
    const c = new THREE.Group();
    add(c, box(w, h, d, 0.016), card, [0, h / 2, 0]);
    add(c, box(0.13, 0.008, d + 0.008, 0.003), tape, [0, h + 0.001, 0]);
    add(c, box(0.13, 0.17, 0.01, 0.003), tape, [0, h - 0.083, d / 2]);
    c.position.set(...at);
    c.rotation.y = turn;
    g.add(c);
    return c;
  };

  const big = carton(1.12, 0.8, 0.86, [-0.22, 0, -0.15], 0.24);
  add(big, box(0.36, 0.25, 0.008, 0.003), white, [0.27, 0.26, 0.431]);
  [0.012, 0.03, 0.014, 0.022, 0.012, 0.034, 0.014, 0.02].forEach((w, i) => {
    add(big, box(w, 0.13, 0.006, 0.002), black, [0.14 + i * 0.037, 0.28, 0.436]);
  });
  carton(0.74, 0.5, 0.6, [-0.3, 0.8, -0.15], -0.12);
  carton(0.52, 0.4, 0.5, [0.62, 0, 0.36], -0.42);
  return g;
}

/** Gold: a stack of bars */
function gold() {
  const g = new THREE.Group();
  const metal = paint('#ffc021', 0.2, 0.58); // full metal only mirrors the dim studio and turns brown
  const s = new THREE.Shape();
  s.moveTo(-0.2, 0);
  s.lineTo(0.2, 0);
  s.lineTo(0.145, 0.19);
  s.lineTo(-0.145, 0.19);
  s.closePath();
  const bar = cut(s, 0.98, 0.02);
  for (const [row, count] of [3, 2, 1].entries()) {
    for (let i = 0; i < count; i++) {
      add(g, bar, metal, [(i - (count - 1) / 2) * 0.42, 0.096 + row * 0.192, 0]);
    }
  }
  g.rotation.y = 0.55;
  return new THREE.Group().add(g);
}

/** Shoes: a pair of sandals leaning on their box */
function sandals() {
  const g = new THREE.Group();
  const lid = paint('#2f9e63', 0.6);
  add(g, box(1.36, 0.46, 0.72, 0.012), paint('#f4f1ea', 0.75), [0, 0.23, -0.35]);
  add(g, box(1.42, 0.17, 0.78, 0.014), lid, [0, 0.47, -0.35]);

  const sole = (k: number) => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5 * k);
    s.bezierCurveTo(0.13 * k, -0.5 * k, 0.17 * k, -0.4 * k, 0.15 * k, -0.24 * k);
    s.bezierCurveTo(0.13 * k, -0.06 * k, 0.2 * k, 0.05 * k, 0.205 * k, 0.22 * k);
    s.bezierCurveTo(0.21 * k, 0.4 * k, 0.12 * k, 0.5 * k, 0.03 * k, 0.5 * k);
    s.bezierCurveTo(-0.09 * k, 0.5 * k, -0.17 * k, 0.36 * k, -0.18 * k, 0.2 * k);
    s.bezierCurveTo(-0.185 * k, 0.04 * k, -0.12 * k, -0.08 * k, -0.14 * k, -0.24 * k);
    s.bezierCurveTo(-0.16 * k, -0.4 * k, -0.13 * k, -0.5 * k, 0, -0.5 * k);
    return s;
  };
  const rubber = paint('#3a2417', 0.7);
  const leather = paint('#d99a5b', 0.6);
  const strap = paint('#7a3f1d', 0.5);
  const arch = (r: number, width: number) => new THREE.TorusGeometry(r, 0.02, 10, 32, Math.PI).scale(1, 0.8, width / 0.04);

  const sandal = (side: 1 | -1) => {
    const shoe = new THREE.Group();
    add(shoe, cut(sole(1), 0.08), rubber);
    add(shoe, cut(sole(0.92), 0.03, 0.008), leather, [0, 0, 0.05]);
    // Straps arch over the sole, so they are turned to stand on its face
    add(shoe, arch(0.185, 0.17), strap, [0.01, 0.13, 0.03], [Math.PI / 2, 0.28, 0]);
    add(shoe, arch(0.185, 0.17), strap, [0.01, 0.13, 0.03], [Math.PI / 2, -0.28, 0]);
    add(shoe, arch(0.06, 0.06), strap, [-0.03, 0.36, 0.05], [Math.PI / 2, 0, 0]);
    shoe.scale.x = side;
    return shoe;
  };
  for (const side of [1, -1] as const) {
    const shoe = sandal(side);
    shoe.position.set(side * 0.3, 0.37, 0.4);
    shoe.rotation.set(-0.82, 0, side * -0.14);
    g.add(shoe);
  }
  return g;
}

/** Restaurants: a cup of coffee */
function coffee() {
  const g = new THREE.Group();
  const china = paint('#ffffff', 0.18);
  const turn = (points: [number, number][]) =>
    new THREE.LatheGeometry(
      new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(60),
      72,
    );
  add(g, turn([[0.001, 0.03], [0.3, 0.03], [0.62, 0.1], [0.64, 0.115], [0.62, 0.125], [0.32, 0.06], [0.001, 0.06]]), china);
  add(g, turn([[0.001, 0.07], [0.2, 0.07], [0.31, 0.17], [0.4, 0.42], [0.42, 0.64], [0.405, 0.655], [0.39, 0.64], [0.37, 0.42], [0.28, 0.19], [0.18, 0.11], [0.001, 0.11]]), china);
  add(g, new THREE.TorusGeometry(0.15, 0.036, 14, 40, Math.PI * 1.25), china, [0.42, 0.4, 0], [0, 0, -Math.PI * 0.62]);
  add(g, disc(0.375, 0.01), paint('#5a2f14', 0.35), [0, 0.56, 0]);
  add(g, new THREE.TorusGeometry(0.362, 0.012, 8, 60), paint('#b57a3e', 0.5), [0, 0.565, 0], [Math.PI / 2, 0, 0]);

  const steel = paint('#dfe5ee', 0.2, 0.9);
  const spoon = new THREE.Group();
  add(spoon, new THREE.SphereGeometry(0.075, 24, 16).scale(1, 0.28, 1.45), steel, [0, 0, 0.3]);
  add(spoon, new THREE.CapsuleGeometry(0.013, 0.46, 6, 12), steel, [0, 0.012, 0], [Math.PI / 2, 0, 0]);
  spoon.position.set(-0.24, 0.14, 0.4);
  spoon.rotation.set(0.04, 1.2, 0);
  g.add(spoon);
  g.scale.setScalar(1.2);
  return new THREE.Group().add(g);
}

export async function start(root: HTMLElement, setLive: (live: boolean) => void) {
  const canvas = root.querySelector('canvas')!;
  const list = root.querySelector('ul')!;
  const items = [...list.children] as HTMLElement[];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(2); // on every screen: the small print on the till needs the extra pixels
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;

  const screen = await new THREE.TextureLoader().loadAsync('/counter/till-screen.webp');
  screen.colorSpace = THREE.SRGBColorSpace;
  screen.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const studio = new THREE.PMREMGenerator(renderer);
  scene.environment = studio.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.8;
  studio.dispose();

  const key = new THREE.DirectionalLight('#fff4e6', 2.4);
  key.position.set(-5, 8, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 1024);
  key.shadow.radius = 4;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  const top = new THREE.Mesh(
    new THREE.PlaneGeometry(60, TOP_DEPTH * 2).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ color: '#0d1b36', opacity: 0.32 }),
  );
  top.receiveShadow = true;
  scene.add(top);

  const objects = [till(screen), cartons(), gold(), sandals(), coffee()];
  scene.add(...objects);

  const camera = new THREE.PerspectiveCamera();
  const lift = objects.map(() => 0);
  let width = 1; // of the window, in units
  let inRow = false; // the products pass by one at a time: swiped on small screens, pinned on large ones
  let pinned = false; // the page scroll moves the row
  let hovered = -1;
  let eye = 0;
  let aim = 0;
  let frame = 0;
  let last = 0;

  function draw(now: number) {
    frame = 0;
    const ease = 1 - Math.exp(-Math.max(now - last, 0) / 110);
    last = now;
    let moving = false;
    const easeTo = (from: number, to: number) => {
      if (Math.abs(to - from) < 0.002) return to;
      moving = true;
      return from + (to - from) * ease;
    };

    const view = canvas.getBoundingClientRect();
    const xs = items.map((item) => {
      const text = item.getBoundingClientRect();
      return ((text.left + text.width / 2 - view.left) / view.width - 0.5) * width;
    });
    objects.forEach((o, i) => {
      const up = inRow ? Math.max(0, 1 - Math.abs(xs[i] / (xs[1] - xs[0]))) : Number(i === hovered);
      lift[i] = easeTo(lift[i], calm ? 0 : up);
      o.position.set(xs[i], lift[i] * 0.16, 0);
      o.rotation.y = lift[i] * 0.3;
      o.scale.setScalar(pinned ? 1 + (CLOSE_UP[i] - 1) * lift[i] : 1);
    });

    eye = easeTo(eye, aim);
    const k = NEAR / EYE.z;
    camera.position.set(eye, EYE.y, EYE.z);
    camera.projectionMatrix.makePerspective(
      (-width / 2 - eye) * k,
      (width / 2 - eye) * k,
      (FLOOR + VIEW - EYE.y) * k,
      (FLOOR - EYE.y) * k,
      NEAR,
      FAR,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    renderer.render(scene, camera);
    if (moving) frame = requestAnimationFrame(draw);
  }
  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(draw);
  }

  function layout() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!h) return;
    width = (VIEW * w) / h;
    renderer.setSize(w, h, false);
    inRow = getComputedStyle(list).display === 'flex';
    pinned = getComputedStyle(root).position === 'sticky';
    Object.assign(key.shadow.camera, { left: -width / 2 - 2, right: width / 2 + 2, top: 4, bottom: -4, near: 1, far: 24 });
    key.shadow.camera.updateProjectionMatrix();
    cancelAnimationFrame(frame);
    draw(performance.now()); // now, because setSize has just cleared the canvas
  }

  const off = new AbortController();
  const on = { signal: off.signal };
  const point = (e: Event) => {
    hovered = items.findIndex((item) => item.contains(e.target as Node));
    wake();
  };
  list.addEventListener('pointerover', point, on);
  list.addEventListener('focusin', point, on);
  for (const leave of ['pointerleave', 'focusout']) {
    list.addEventListener(leave, () => ((hovered = -1), (aim = 0), wake()), on);
  }
  list.addEventListener('pointermove', (e) => {
    if (calm || e.pointerType !== 'mouse') return;
    aim = (e.clientX / innerWidth - 0.5) * 5;
    wake();
  }, on);
  list.addEventListener('scroll', wake, { ...on, passive: true });
  addEventListener('scroll', () => {
    if (!pinned) return;
    const { top, bottom } = canvas.getBoundingClientRect();
    if (bottom > 0 && top < innerHeight) wake();
  }, { ...on, passive: true });
  canvas.addEventListener('webglcontextlost', () => setLive(false), on);

  const resized = new ResizeObserver(layout);
  resized.observe(canvas);
  layout();
  setLive(true);

  return () => {
    off.abort();
    resized.disconnect();
    cancelAnimationFrame(frame);
    renderer.dispose();
  };
}
