// Hero v3: a calm, white architectural model of an oil field.
// Everything physical is white, like a presentation model; blue is reserved
// for the signal: sensors ping, packets arc over LoRa to the gateway, and the
// gateway's coverage ripples across the ground. No cards, no labels.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BoxGeometry, CylinderGeometry, SphereGeometry,
  ConeGeometry, TorusGeometry, PlaneGeometry, RingGeometry, ExtrudeGeometry, Shape, EdgesGeometry,
  LineSegments, LineBasicMaterial, LineDashedMaterial, Line, MeshLambertMaterial, MeshBasicMaterial,
  ShadowMaterial, HemisphereLight, DirectionalLight, BufferGeometry, Float32BufferAttribute, Points,
  ShaderMaterial, Vector2, Vector3, Vector4, Raycaster, Plane, PCFShadowMap, QuadraticBezierCurve3,
} from "three";

const BLUE = 0x3a7ee4;
const UP = new Vector3(0, 1, 0);

export function createHero({ canvas, reduced }) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch { return null; }
  if (!renderer.getContext()) return null;
  renderer.setClearColor(0xffffff, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.5, 200);
  const world = new Group();
  world.position.set(-1.3, 0, 1.0); // centre the plan on the origin
  scene.add(world);

  /* ---------------------------------------------------------------- materials */
  const WHITE = new MeshLambertMaterial({ color: 0xffffff });
  const STEEL = new MeshLambertMaterial({ color: 0xe9ecf1 });
  const SHADE = new MeshLambertMaterial({ color: 0xc7ccd4 });
  const EDGE = new LineBasicMaterial({ color: 0x0a0b0d, transparent: true, opacity: 0.14 });
  const WIRE = new LineBasicMaterial({ color: 0x0a0b0d, transparent: true, opacity: 0.2 });

  const geoCache = new Map();
  const cyl = (r) => { const k = "c" + r; if (!geoCache.has(k)) geoCache.set(k, new CylinderGeometry(r, r, 1, 12)); return geoCache.get(k); };

  function add(geo, mat, parent, x, y, z, edges = true) {
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    if (edges) m.add(new LineSegments(new EdgesGeometry(geo, 30), EDGE));
    parent.add(m);
    return m;
  }
  const box = (w, h, d, parent, x, y, z, mat = WHITE) => add(new BoxGeometry(w, h, d), mat, parent, x, y, z);
  function placeRod(m, a, b) {
    const d = new Vector3().subVectors(b, a);
    const L = d.length();
    m.position.copy(a).addScaledVector(d, 0.5);
    m.scale.set(1, L, 1);
    m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / L));
  }
  function rod(a, b, r, parent, mat = WHITE) {
    const m = new Mesh(cyl(r), mat);
    m.castShadow = m.receiveShadow = true;
    placeRod(m, a, b);
    parent.add(m);
    return m;
  }
  const V = (x, y, z) => new Vector3(x, y, z);

  /* ---------------------------------------------------------------- lights + shadow catcher */
  scene.add(new HemisphereLight(0xffffff, 0xcfd5de, 2.1));
  const sun = new DirectionalLight(0xffffff, 1.9);
  sun.position.set(-2.5, 15, 7.5);
  sun.castShadow = true;
  const small = innerWidth < 760;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  const catcher = new Mesh(new PlaneGeometry(60, 60), new ShadowMaterial({ color: 0x1a2233, opacity: 0.2 }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.receiveShadow = true;
  world.add(catcher);

  /* ---------------------------------------------------------------- pumpjack */
  const PIV = 1.8, CR = 0.3, REAR = 1.3, HR = 2.05, CARRIER = 1.2;
  function pumpjack(x, z, s, phase) {
    const g = new Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    world.add(g);
    box(3.6, 0.14, 0.9, g, -0.2, 0.07, 0);
    // samson post: two front legs and a rear brace
    rod(V(0.35, 0.14, 0.36), V(0, PIV, 0), 0.045, g);
    rod(V(0.35, 0.14, -0.36), V(0, PIV, 0), 0.045, g);
    rod(V(-0.75, 0.14, 0), V(0, PIV, 0), 0.045, g);
    box(0.24, 0.16, 0.34, g, 0, PIV - 0.02, 0);
    // walking beam with horsehead
    const beam = new Group();
    beam.position.set(0, PIV, 0);
    g.add(beam);
    box(3.1, 0.17, 0.17, beam, 0.25, 0.1, 0);
    const hs = new Shape();
    hs.absarc(0, 0, HR, -0.3, 0.24, false);
    hs.absarc(0, 0, HR - 0.22, 0.24, -0.3, true);
    const hg = new ExtrudeGeometry(hs, { depth: 0.28, bevelEnabled: false, curveSegments: 18 });
    hg.translate(0, 0, -0.14);
    add(hg, WHITE, beam, 0, 0, 0);
    box(0.12, 0.1, 0.84, beam, -REAR, -0.02, 0); // equaliser
    // gearbox, crank, motor
    const C = V(-1.35, 0.85, 0);
    box(0.6, 0.71, 0.45, g, C.x, 0.495, 0);
    box(0.5, 0.34, 0.36, g, -1.95, 0.31, 0.12, SHADE);
    box(0.62, 0.3, 0.05, g, -1.66, 0.5, 0.33);
    const crank = new Group();
    crank.position.copy(C);
    g.add(crank);
    for (const zz of [-0.3, 0.3]) {
      box(0.72, 0.12, 0.06, crank, -0.06, 0, zz);
      box(0.3, 0.44, 0.09, crank, -0.34, 0, zz + Math.sign(zz) * 0.02, SHADE);
    }
    const pit = [-0.36, 0.36].map(() => rod(V(0, 0, 0), V(0, 1, 0), 0.03, g));
    // wellhead + polished rod
    const wh = new Group();
    wh.position.set(HR, 0, 0);
    g.add(wh);
    add(new CylinderGeometry(0.22, 0.22, 0.1, 24), WHITE, wh, 0, 0.05, 0);
    add(new CylinderGeometry(0.1, 0.1, 0.56, 16), WHITE, wh, 0, 0.38, 0, false);
    add(new CylinderGeometry(0.075, 0.075, 0.12, 16), WHITE, wh, 0, 0.68, 0);
    const tee = add(new CylinderGeometry(0.075, 0.075, 0.3, 14), STEEL, wh, 0.12, 0.38, 0, false);
    tee.rotation.z = Math.PI / 2;
    add(new TorusGeometry(0.11, 0.016, 6, 24), SHADE, wh, 0, 0.5, 0.15, false);
    const polished = rod(V(0, 0, 0), V(0, 1, 0), 0.02, g, STEEL);
    const cable = rod(V(0, 0, 0), V(0, 1, 0), 0.012, g, SHADE);
    const carrier = box(0.08, 0.05, 0.3, g, HR, CARRIER, 0);

    const a = new Vector3(), b = new Vector3();
    function update(t) {
      const phi = phase + t * ((Math.PI * 2) / 5.6); // ~11 strokes a minute
      const th = Math.asin((-CR * Math.sin(phi)) / REAR);
      crank.rotation.z = phi;
      beam.rotation.z = th;
      const px = C.x + CR * Math.cos(phi), py = C.y + CR * Math.sin(phi);
      const rx = -REAR * Math.cos(th), ry = PIV - REAR * Math.sin(th);
      pit.forEach((m, i) => {
        const zz = i ? 0.36 : -0.36;
        placeRod(m, a.set(px, py, zz), b.set(rx, ry, zz));
      });
      const cy = CARRIER + HR * th;
      carrier.position.y = cy;
      placeRod(polished, a.set(HR, cy - 0.75, 0), b.set(HR, cy, 0));
      placeRod(cable, a.set(HR, cy, 0), b.set(HR, PIV, 0));
    }
    update(0);
    return { update, wellhead: V(x + HR * s, 0, z) };
  }

  const pumps = [pumpjack(-2.2, 1.2, 1, 0), pumpjack(-1.3, -2.9, 0.8, 2.1)];

  /* ---------------------------------------------------------------- pipeline on supports */
  const PY = 0.38;
  function pipe(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = V(pts[i][0], PY, pts[i][1]), b = V(pts[i + 1][0], PY, pts[i + 1][1]);
      rod(a, b, 0.07, world, STEEL);
      const L = a.distanceTo(b), n = Math.floor(L / 0.9);
      for (let k = 1; k <= n; k++) {
        const p = a.clone().lerp(b, k / (n + 1));
        rod(V(p.x, 0, p.z), V(p.x, PY - 0.06, p.z), 0.025, world);
        box(0.22, 0.04, 0.06, world, p.x, PY - 0.08, p.z).rotation.y = Math.abs(b.x - a.x) > 0.01 ? Math.PI / 2 : 0;
      }
    }
    pts.slice(1, -1).forEach(([x, z]) => add(new SphereGeometry(0.085, 14, 10), STEEL, world, x, PY, z, false));
  }
  const wA = pumps[0].wellhead, wB = pumps[1].wellhead;
  pipe([[wA.x + 0.25, wA.z], [1.4, wA.z], [1.4, wB.z], [wB.x + 0.2, wB.z]]);
  pipe([[1.4, 0.9], [2.27, 0.9]]);
  pipe([[1.4, -1.3], [2.62, -1.3]]);

  /* ---------------------------------------------------------------- tanks */
  function tank(x, z, r, h) {
    add(new CylinderGeometry(r + 0.08, r + 0.08, 0.08, 48), WHITE, world, x, 0.04, z);
    add(new CylinderGeometry(r, r, h, 48), WHITE, world, x, h / 2 + 0.08, z);
    add(new ConeGeometry(r * 1.01, 0.26, 48), WHITE, world, x, h + 0.08 + 0.13, z);
    for (const y of [0.34, 0.6, 0.86]) {
      const band = new Mesh(new TorusGeometry(r + 0.004, 0.006, 4, 64), SHADE);
      band.rotation.x = Math.PI / 2;
      band.position.set(x, 0.08 + h * y, z);
      world.add(band);
    }
    const rail = new Mesh(new TorusGeometry(r * 0.98, 0.012, 4, 64, Math.PI * 0.7), SHADE);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(x, h + 0.36, z);
    world.add(rail);
    return V(x, h + 0.08, z);
  }
  const t1 = tank(3.2, 0.9, 0.95, 1.8);
  const t2 = tank(3.4, -1.3, 0.8, 1.45);

  /* ---------------------------------------------------------------- cabin + gateway mast */
  box(1.6, 1.0, 1.1, world, 5.1, 0.5, -0.9);
  box(1.8, 0.08, 1.3, world, 5.1, 1.04, -0.9);
  box(0.42, 0.72, 0.02, world, 4.75, 0.38, -0.34, SHADE);
  box(0.6, 0.16, 0.02, world, 5.45, 0.7, -0.34, SHADE);
  box(0.36, 0.3, 0.14, world, 5.95, 0.4, -0.7);

  const M = V(5.5, 0, -2.85), MH = 5.2;
  box(1.0, 0.1, 1.0, world, M.x, 0.05, M.z);
  const legs = [0, 1, 2].map((i) => {
    const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
    return [Math.cos(a), Math.sin(a)];
  });
  const legAt = (i, y) => {
    const r = 0.3 + (0.1 - 0.3) * (y / MH);
    return V(M.x + legs[i][0] * r, y, M.z + legs[i][1] * r);
  };
  legs.forEach((_, i) => rod(legAt(i, 0.1), legAt(i, MH), 0.026, world));
  const lat = [];
  for (let y = 0.1; y < MH - 0.3; y += 0.42) {
    for (let i = 0; i < 3; i++) {
      const p = legAt(i, y), q = legAt((i + 1) % 3, y + 0.42);
      lat.push(p.x, p.y, p.z, q.x, q.y, q.z);
    }
  }
  world.add(new LineSegments(new BufferGeometry().setAttribute("position", new Float32BufferAttribute(lat, 3)), WIRE));
  const TOP = V(M.x, MH + 0.95, M.z);
  rod(V(M.x, MH, M.z), TOP, 0.03, world);
  rod(V(M.x + 0.26, MH - 0.4, M.z), V(M.x + 0.26, MH + 0.55, M.z), 0.02, world);
  rod(V(M.x, MH - 0.4, M.z), V(M.x + 0.26, MH - 0.4, M.z), 0.015, world);
  box(0.16, 0.26, 0.12, world, M.x + 0.12, MH - 0.9, M.z + 0.2);
  const panel = box(0.72, 0.03, 0.5, world, M.x - 0.36, 2.3, M.z + 0.36, SHADE);
  panel.rotation.x = 0.6;
  rod(V(M.x, 2.1, M.z + 0.1), V(M.x - 0.36, 2.25, M.z + 0.3), 0.018, world);
  box(0.36, 0.56, 0.26, world, M.x + 0.55, 0.38, M.z + 0.2);
  const guys = [];
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.4;
    const top = legAt(i, MH - 0.6);
    guys.push(top.x, top.y, top.z, M.x + Math.cos(a) * 2.1, 0, M.z + Math.sin(a) * 2.1);
  }
  world.add(new LineSegments(new BufferGeometry().setAttribute("position", new Float32BufferAttribute(guys, 3)), WIRE));

  /* ---------------------------------------------------------------- sensors */
  const LED_GEO = new SphereGeometry(0.04, 12, 8);
  const sensors = [];
  function sensor(x, y, z) {
    box(0.14, 0.16, 0.1, world, x, y, z);
    const mat = new MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.5 });
    const led = new Mesh(LED_GEO, mat);
    led.position.set(x, y + 0.11, z);
    world.add(led);
    sensors.push({ p: V(x, y + 0.11, z), mat, flash: -10 });
  }
  sensor(wA.x, 0.82, wA.z + 0.16);
  sensor(wB.x, 0.7, wB.z + 0.14);
  sensor(1.4, PY + 0.16, -0.3);
  sensor(t1.x + 0.5, t1.y + 0.14, t1.z + 0.2);
  sensor(t2.x + 0.35, t2.y + 0.12, t2.z + 0.25);
  sensor(-3.55, 0.98, 1.43);

  // dashed link: drawn only while a packet is on it, then it fades
  const arcs = sensors.map((s) => {
    const mid = s.p.clone().lerp(TOP, 0.5);
    mid.y = Math.max(s.p.y, TOP.y) + 0.6;
    const curve = new QuadraticBezierCurve3(s.p, mid, TOP);
    const mat = new LineDashedMaterial({ color: BLUE, transparent: true, opacity: 0, dashSize: 0.09, gapSize: 0.11, depthWrite: false });
    const l = new Line(new BufferGeometry().setFromPoints(curve.getPoints(48)), mat);
    l.computeLineDistances();
    l.visible = false;
    world.add(l);
    s.link = l;
    s.sent = -10;
    return curve;
  });

  /* ---------------------------------------------------------------- ground: a fine dot plan */
  const CEN = new Vector2(0.6, -0.8), GR = 10.5;
  const gp = [], gr = [];
  for (let x = -GR; x <= GR; x += 0.3) {
    for (let z = -GR; z <= GR; z += 0.3) {
      if (x * x + z * z > GR * GR) continue;
      gp.push(CEN.x + x, 0.003, CEN.y + z);
      gr.push(Math.random());
    }
  }
  const dotsGeo = new BufferGeometry();
  dotsGeo.setAttribute("position", new Float32BufferAttribute(gp, 3));
  dotsGeo.setAttribute("aRnd", new Float32BufferAttribute(gr, 1));
  const NR = 8;
  const rips = Array.from({ length: NR }, () => new Vector4(0, 0, -100, 0));
  const dotsMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 }, uReveal: { value: reduced ? 1 : 0 }, uFocal: { value: 800 }, uPR: { value: 1 },
      uRip: { value: rips }, uCen: { value: CEN }, uR: { value: GR }, uGate: { value: new Vector2(M.x, M.z) },
    },
    vertexShader: /* glsl */ `
      uniform float uTime, uReveal, uFocal, uPR, uR;
      uniform vec4 uRip[${NR}];
      uniform vec2 uCen, uGate;
      attribute float aRnd;
      varying float vA, vB;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec2 p = position.xz;
        float r = distance(p, uCen);
        float edge = smoothstep(uR, uR * 0.3, r);
        float rev = smoothstep(0.0, 1.2, uReveal * (uR + 2.0) - r - aRnd * 0.8);
        float b = 0.0;
        for (int i = 0; i < ${NR}; i++) {
          vec4 R = uRip[i];
          float age = uTime - R.z;
          if (age < 0.0 || age > 5.0) continue;
          float d = distance(p, R.xy);
          float band = exp(-pow((d - age * 3.0) / 0.55, 2.0));
          b += band * exp(-age * 0.7) * R.w;
        }
        float cov = 0.16 * smoothstep(5.0, 1.5, distance(p, uGate));
        b = clamp(b, 0.0, 1.0);
        vB = clamp(b + cov, 0.0, 1.0);
        vA = edge * rev * (0.2 + 0.75 * b + cov * 0.6);
        vec4 mv = viewMatrix * wp;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = 0.042 * uFocal * uPR * (1.0 + 1.1 * b) / -mv.z;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA, vB;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.25, d) * vA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(0.06, 0.07, 0.09), vec3(0.227, 0.494, 0.894), vB), a);
      }`,
  });
  const dots = new Points(dotsGeo, dotsMat);
  dots.frustumCulled = false;
  dots.renderOrder = 1;
  world.add(dots);

  /* ---------------------------------------------------------------- signal: packets, glows, rings */
  const TRAIL = 16, NPK = 8, NUP = 4;
  const NPTS = NPK * TRAIL + NUP * 6 + sensors.length + 1;
  const pPos = new Float32Array(NPTS * 3), pA = new Float32Array(NPTS), pS = new Float32Array(NPTS);
  const pGeo = new BufferGeometry();
  pGeo.setAttribute("position", new Float32BufferAttribute(pPos, 3));
  pGeo.setAttribute("aA", new Float32BufferAttribute(pA, 1));
  pGeo.setAttribute("aS", new Float32BufferAttribute(pS, 1));
  const pMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uFocal: dotsMat.uniforms.uFocal, uPR: dotsMat.uniforms.uPR },
    vertexShader: /* glsl */ `
      uniform float uFocal, uPR;
      attribute float aA, aS;
      varying float vA;
      void main() {
        vA = aA;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aS * uFocal * uPR / -mv.z;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float core = smoothstep(0.16, 0.1, d);
        float halo = exp(-d * d * 22.0) * 0.32;
        float a = (core + halo * (1.0 - core)) * vA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(0.227, 0.494, 0.894, a);
      }`,
  });
  const pPoints = new Points(pGeo, pMat);
  pPoints.frustumCulled = false;
  pPoints.renderOrder = 3;
  world.add(pPoints);
  const pPosAttr = pGeo.attributes.position.array, pAAttr = pGeo.attributes.aA.array, pSAttr = pGeo.attributes.aS.array;

  const ringGeo = new RingGeometry(0.94, 1, 72);
  ringGeo.rotateX(-Math.PI / 2);
  const rings = Array.from({ length: 10 }, () => {
    const m = new Mesh(ringGeo, new MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0, depthWrite: false }));
    m.visible = false;
    m.renderOrder = 2;
    world.add(m);
    return { m, t0: -10, dur: 1, max: 1 };
  });
  let ringI = 0;
  function ring(p, max, dur, t) {
    const r = rings[ringI++ % rings.length];
    r.m.position.copy(p);
    Object.assign(r, { t0: t, dur, max });
    r.m.visible = true;
  }
  let ripI = 0;
  function ripple(x, z, strength, t) { rips[ripI++ % NR].set(x, z, t, strength); }

  const packets = Array.from({ length: NPK }, () => ({ on: false, curve: null, t0: 0, dur: 1.7 }));
  const ups = Array.from({ length: NUP }, () => ({ t0: -10 }));
  let upI = 0, lastUp = -10;
  function transmit(s, t) {
    const pk = packets.find((p) => !p.on) || packets[0];
    Object.assign(pk, { on: true, curve: arcs[sensors.indexOf(s)], t0: t, dur: 1.5 + s.p.distanceTo(TOP) * 0.05 });
    s.flash = t;
    s.sent = t;
    s.dur = pk.dur;
    ring(V(s.p.x, s.p.y - 0.1, s.p.z), 0.7, 1.4, t);
  }
  function arrive(t) {
    ups[upI++ % NUP].t0 = t;
    lastUp = t;
    ring(V(TOP.x, TOP.y - 0.2, TOP.z), 0.9, 1.2, t);
    ripple(M.x, M.z, 0.55, t);
  }

  /* ---------------------------------------------------------------- framing */
  let W = 1, H = 1, dist = 30;
  const target = V(0, 0.9, -0.2);
  function frame() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    const mobile = W < 760;
    const pr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75);
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const R = 6.4;
    if (mobile) {
      dist = Math.max(R / (tan * camera.aspect * 1.02), R / (tan * 0.44));
      camera.setViewOffset(W, H, 0, -H * 0.25, W, H);
    } else {
      const squeeze = Math.min(1.45, Math.max(1, 1360 / W));
      dist = Math.max(R / (tan * 0.86), (R * squeeze) / (tan * camera.aspect * 0.5));
      camera.setViewOffset(W, H, -W * (0.235 + (squeeze - 1) * 0.1), -H * 0.06, W, H);
    }
    camera.updateProjectionMatrix();
    dotsMat.uniforms.uFocal.value = H / (2 * tan);
    dotsMat.uniforms.uPR.value = pr;
    if (!running) render(now);
  }

  /* ---------------------------------------------------------------- interaction */
  const mouse = new Vector2(), eased = new Vector2();
  let scrollP = 0, now = 0;
  const clock0 = performance.now();
  const ray = new Raycaster(), ground = new Plane(UP, 0), hit = new Vector3();
  const ndcOf = (e) => {
    const r = canvas.getBoundingClientRect();
    return new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
  };
  function onMove(e) { mouse.copy(ndcOf(e)); }
  function onClick(e) {
    ray.setFromCamera(ndcOf(e), camera);
    if (!ray.ray.intersectPlane(ground, hit)) return;
    const x = hit.x - world.position.x, z = hit.z - world.position.z;
    if (reduced) runFor(5);
    ripple(x, z, 1, now);
    let best = sensors[0], bd = Infinity;
    for (const s of sensors) {
      const d = (s.p.x - x) ** 2 + (s.p.z - z) ** 2;
      if (d < bd) { bd = d; best = s; }
    }
    transmit(best, now);
  }
  if (!reduced) addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("click", onClick);

  /* ---------------------------------------------------------------- loop */
  const qa = new Vector3();
  let nextAuto = 0.9, order = [], running = false, visible = true, raf = 0, stopAt = Infinity;
  function put(k, x, y, z, a, s) { pPosAttr[k * 3] = x; pPosAttr[k * 3 + 1] = y; pPosAttr[k * 3 + 2] = z; pAAttr[k] = a; pSAttr[k] = s; }
  function render(t) {
    now = t;
    const intro = reduced ? 1 : Math.min(1, t / 2.4);
    const ease = 1 - Math.pow(1 - intro, 3);
    dotsMat.uniforms.uTime.value = t;
    dotsMat.uniforms.uReveal.value = ease;

    if (!reduced) pumps.forEach((p) => p.update(t));

    // camera: slow drift + pointer parallax + scroll lift
    eased.lerp(mouse, 0.04);
    const az = 0.36 + eased.x * 0.06 + (reduced ? 0 : Math.sin(t * 0.07) * 0.035) + scrollP * 0.18;
    const el = 0.56 + eased.y * 0.025 + scrollP * 0.16;
    const d = dist * (1.06 - 0.06 * ease) * (1 + scrollP * 0.12);
    camera.position.set(target.x + d * Math.cos(el) * Math.sin(az), target.y + d * Math.sin(el), target.z + d * Math.cos(el) * Math.cos(az));
    camera.lookAt(target);

    // automatic transmissions, in a shuffled order so nothing feels scripted
    if (!reduced && t > nextAuto) {
      if (!order.length) order = sensors.slice().sort(() => Math.random() - 0.5);
      transmit(order.pop(), t);
      nextAuto = t + 1.3 + Math.random() * 1.2;
    }

    let k = 0;
    for (const pk of packets) {
      const u = pk.on ? (t - pk.t0) / pk.dur : 2;
      if (pk.on && u >= 1) { pk.on = false; arrive(t); }
      for (let j = 0; j < TRAIL; j++, k++) {
        const v = u - j * 0.022;
        if (!pk.on || v < 0 || v > 1) { pAAttr[k] = 0; continue; }
        const e = v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
        pk.curve.getPoint(e, qa);
        put(k, qa.x, qa.y, qa.z, (1 - j / TRAIL) ** 1.6 * (j ? 0.7 : 1), j ? 0.22 * (1 - j / TRAIL) + 0.08 : 0.42);
      }
    }
    for (const up of ups) {
      const u = (t - up.t0) / 1.6;
      for (let j = 0; j < 6; j++, k++) {
        const v = u - j * 0.05;
        if (v < 0 || v > 1) { pAAttr[k] = 0; continue; }
        put(k, TOP.x, TOP.y + 0.2 + v * 2.6, TOP.z, (1 - v) * (1 - j / 6), j ? 0.18 : 0.34);
      }
    }
    for (const s of sensors) {
      const f = Math.max(0, 1 - (t - s.flash) / 0.9);
      s.mat.opacity = 0.45 + 0.55 * f;
      const lu = (t - s.sent) / (s.dur + 1.2);
      s.link.visible = lu >= 0 && lu < 1;
      if (s.link.visible) s.link.material.opacity = 0.42 * Math.min(1, lu * 6) * (1 - lu);
      put(k++, s.p.x, s.p.y, s.p.z, f * 0.9, 0.5 + f * 0.4);
    }
    const gf = Math.max(0, 1 - (t - lastUp) / 0.8);
    put(k, TOP.x, TOP.y, TOP.z, 0.25 + 0.75 * gf, 0.4 + 0.3 * gf);
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.aA.needsUpdate = true;
    pGeo.attributes.aS.needsUpdate = true;

    for (const r of rings) {
      if (!r.m.visible) continue;
      const u = (t - r.t0) / r.dur;
      if (u > 1 || u < 0) { r.m.visible = false; continue; }
      r.m.scale.setScalar(0.05 + r.max * (1 - Math.pow(1 - u, 3)));
      r.m.material.opacity = 0.6 * (1 - u);
    }

    renderer.render(scene, camera);
  }

  function loop() {
    raf = 0;
    if (!running) return;
    const t = (performance.now() - clock0) / 1000;
    render(t);
    if (reduced && t > stopAt) { running = false; return; }
    raf = requestAnimationFrame(loop);
  }
  function start() { if (!running && visible && !document.hidden) { running = true; raf = requestAnimationFrame(loop); } }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  function runFor(sec) { stopAt = (performance.now() - clock0) / 1000 + sec; start(); }

  if (reduced) pumps.forEach((p) => p.update(1.3));
  const ro = new ResizeObserver(frame);
  ro.observe(canvas);
  frame();
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !reduced) start();
    else if (!visible) stop();
  });
  io.observe(canvas);
  const onVis = () => (document.hidden ? stop() : !reduced && start());
  document.addEventListener("visibilitychange", onVis);
  if (!reduced) start();
  requestAnimationFrame(() => canvas.classList.add("is-on"));

  return {
    setScroll(p) { scrollP = p; if (reduced && !running) render(now); },
    ripple(x, z) { ripple(x, z, 1, now); },
    dispose() {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      removeEventListener("pointermove", onMove);
      canvas.removeEventListener("click", onClick);
      renderer.dispose();
    },
  };
}
