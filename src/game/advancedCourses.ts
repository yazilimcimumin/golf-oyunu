import type { HoleDef, WallDef, WallKind } from './types';

function rectBorderWalls(
  cx: number,
  cz: number,
  w: number,
  d: number,
  yBase = 0,
  kind: WallKind = 'oak',
  thickness = 0.42,
  height = 0.58,
  restitution = 0.74,
): WallDef[] {
  const hw = w / 2;
  const hd = d / 2;
  const ht = thickness / 2;
  return [
    { x: cx, z: cz - hd - ht, length: w + thickness * 2, thickness, height, yBase, kind, restitution },
    { x: cx, z: cz + hd + ht, length: w + thickness * 2, thickness, height, yBase, kind, restitution },
    { x: cx - hw - ht, z: cz, length: d, thickness, height, angle: Math.PI / 2, yBase, kind, restitution },
    { x: cx + hw - ht + thickness, z: cz, length: d, thickness, height, angle: Math.PI / 2, yBase, kind, restitution },
  ];
}

function rail(
  x: number,
  z: number,
  length: number,
  angle: number,
  yBase = 0,
  kind: WallKind = 'oak',
  thickness = 0.36,
  height = 0.56,
  restitution = 0.76,
): WallDef {
  return { x, z, length, thickness, height, angle, yBase, kind, restitution };
}

export const ADVANCED_COURSES: HoleDef[] = [
  // ── HOLE 31: Frost Pond (Par 3) — Glazed low-friction ice rink ───────────────
  {
    id: 31,
    name: 'Buzlu Göl',
    subtitle: 'Düşük sürtünmeli buz pistinde nazikçe kay ve orta adadan sektir.',
    theme: 'harbor',
    par: 3,
    tableW: 11.4,
    tableD: 16.8,
    tee: { x: 0, z: 6.2, y: 0 },
    cup: { x: 0, z: -6.0, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 6.1, w: 8.0, d: 2.8, y: 0, kind: 'turf' },
      { x: 0, z: 0.0, w: 8.0, d: 9.6, y: 0, kind: 'ice' },
      { x: 0, z: -6.1, w: 8.0, d: 2.8, y: 0, kind: 'turf' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 8.0, 14.8, 0, 'stone', 0.42, 0.58, 0.85),
      // Diagonal ice deflector wings
      rail(-2.95, 2.2, 2.6, -Math.PI / 4, 0, 'cream', 0.36, 0.54, 0.9),
      rail(2.95, -2.2, 2.6, -Math.PI / 4, 0, 'cream', 0.36, 0.54, 0.9),
      rail(-3.1, -6.5, 2.2, Math.PI / 4, 0, 'cream'),
      rail(3.1, -6.5, 2.2, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: 0, z: 0, radius: 0.62, height: 0.68, restitution: 0.95, kind: 'stone' },
      { x: -1.8, z: -3.2, radius: 0.4, height: 0.58, restitution: 0.92, kind: 'brass' },
      { x: 1.8, z: 3.2, radius: 0.4, height: 0.58, restitution: 0.92, kind: 'brass' },
    ],
    movingBumpers: [],
    rotatingBars: [],
    props: [
      { kind: 'pine', x: -4.8, z: -5.6, y: -0.05, scale: 1.08 },
      { kind: 'pine', x: 4.8, z: 4.8, y: -0.05, scale: 1.02 },
      { kind: 'rock', x: 4.8, z: -4.2, y: -0.05, scale: 1.15 },
      { kind: 'rock', x: -4.8, z: 3.5, y: -0.05, scale: 0.9 },
      { kind: 'lantern', x: -4.7, z: -0.8, y: -0.05, scale: 0.92 },
      { kind: 'lantern', x: 4.7, z: -0.8, y: -0.05, scale: 0.92 },
      { kind: 'lighthouse', x: 4.9, z: -6.8, y: -0.05, scale: 0.92 },
    ],
  },

  // ── HOLE 32: Twin Portals (Par 3) — Brass teleporter wall bypass ─────────────
  {
    id: 32,
    name: 'İkiz Portallar',
    subtitle: 'Parlayan pirinç portala girip geçilmez çit duvarının arkasına ışınlan.',
    theme: 'conservatory',
    par: 3,
    tableW: 11.2,
    tableD: 16.4,
    tee: { x: -2.0, z: 5.9, y: 0 },
    cup: { x: 2.0, z: -5.7, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 3.8, w: 8.2, d: 6.6, y: 0, kind: 'turf' },
      { x: 0, z: -3.8, w: 8.2, d: 6.6, y: 0, kind: 'turf' },
      { x: 2.0, z: 1.9, w: 1.6, d: 2.0, y: 0.015, kind: 'sand' },
      { x: -2.0, z: -2.0, w: 1.6, d: 2.0, y: 0.015, kind: 'sand' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 8.2, 14.2, 0, 'brass', 0.42, 0.62, 0.8),
      // Solid impenetrable dividing hedge wall separating tee room from cup room
      rail(0, 0, 8.2, 0, 0, 'hedge', 0.65, 0.95, 0.7),
      rail(-3.2, -6.2, 2.2, Math.PI / 4, 0, 'cream'),
      rail(3.2, -6.2, 2.2, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: 0, z: -3.6, radius: 0.48, height: 0.62, restitution: 0.95, kind: 'brass' },
    ],
    movingBumpers: [
      { x: 0, z: 3.6, radius: 0.42, height: 0.6, dx: 2.4, dz: 0, speed: 1.4, phase: 0, restitution: 0.92, kind: 'vermilion' },
    ],
    rotatingBars: [],
    portals: [
      {
        id: 'p32',
        color: 'teal',
        a: { x: 2.2, z: 2.2, y: 0 },
        b: { x: -2.2, z: -2.0, y: 0 },
        radius: 0.62,
        exitDirX: 0.52,
        exitDirZ: -0.85,
        exitMinSpeed: 5.5,
      },
    ],
    props: [
      { kind: 'hedgeBall', x: -4.9, z: 0, y: -0.05, scale: 1.15 },
      { kind: 'hedgeBall', x: 4.9, z: 0, y: -0.05, scale: 1.15 },
      { kind: 'cypress', x: -4.9, z: -5.8, y: -0.05, scale: 1.1 },
      { kind: 'cypress', x: 4.9, z: -5.8, y: -0.05, scale: 1.05 },
      { kind: 'lantern', x: -4.8, z: 4.2, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 4.8, z: 4.2, y: -0.05, scale: 0.95 },
      { kind: 'flowerBed', x: -4.85, z: -2.4, y: -0.05, scale: 0.9 },
      { kind: 'flowerBed', x: 4.85, z: 2.4, y: -0.05, scale: 0.9 },
    ],
  },

  // ── HOLE 33: Crosswind Belt (Par 3) — Alternating sideways conveyor belts ────
  {
    id: 33,
    name: 'Çapraz Bantlar',
    subtitle: 'Topu sağa ve sola çeken dönüşümlü konveyör bantlarını hesaplayarak vur.',
    theme: 'clockwork',
    par: 3,
    tableW: 11.4,
    tableD: 16.8,
    tee: { x: 0, z: 6.3, y: 0 },
    cup: { x: 0, z: -6.1, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 8.6, d: 14.8, y: 0, kind: 'turf' },
      // South belt drifts RIGHT (+X)
      { x: 0, z: 3.1, w: 8.4, d: 2.3, y: 0.015, kind: 'conveyor', conveyorDirX: 1, conveyorDirZ: 0, conveyorSpeed: 4.6 },
      // Center belt drifts LEFT (-X)
      { x: 0, z: 0.0, w: 8.4, d: 2.3, y: 0.015, kind: 'conveyor', conveyorDirX: -1, conveyorDirZ: 0, conveyorSpeed: 5.2 },
      // North belt drifts RIGHT (+X)
      { x: 0, z: -3.1, w: 8.4, d: 2.3, y: 0.015, kind: 'conveyor', conveyorDirX: 1, conveyorDirZ: 0, conveyorSpeed: 4.8 },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 8.6, 14.8, 0, 'brass', 0.42, 0.62, 0.84),
      rail(-3.3, -6.4, 2.5, Math.PI / 4, 0, 'cream'),
      rail(3.3, -6.4, 2.5, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: 0, z: 1.55, radius: 0.36, height: 0.56, restitution: 0.92, kind: 'brass' },
      { x: 0, z: -1.55, radius: 0.36, height: 0.56, restitution: 0.92, kind: 'terracotta' },
    ],
    movingBumpers: [],
    rotatingBars: [],
    props: [
      { kind: 'clockTower', x: -5.2, z: -6.2, y: -0.05, scale: 1.05 },
      { kind: 'crate', x: 5.1, z: 4.4, y: -0.05, scale: 1.0 },
      { kind: 'crate', x: 5.1, z: -4.2, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: -5.0, z: 2.8, y: -0.05, scale: 0.92 },
      { kind: 'lantern', x: 5.0, z: 0.0, y: -0.05, scale: 0.92 },
    ],
  },

  // ── HOLE 34: Spring Leap (Par 3) — Airborne jump pad over koi moat ───────────
  {
    id: 34,
    name: 'Yaylı Sıçrayış',
    subtitle: 'Kızıl yaylı pedi kullanarak koi hendeğinin üzerinden havalanıp geç.',
    theme: 'bridges',
    par: 3,
    tableW: 10.6,
    tableD: 18.0,
    tee: { x: 0, z: 6.7, y: 0 },
    cup: { x: 0, z: -6.2, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 4.7, w: 6.8, d: 6.4, y: 0, kind: 'turf' },
      { x: 0, z: -4.8, w: 6.8, d: 6.2, y: 0, kind: 'turf' },
      // Optional narrow side wood plank if player wants to play safe around left side
      { x: -2.6, z: -0.1, w: 1.35, d: 3.4, y: 0, kind: 'wood' },
    ],
    ramps: [],
    waterZones: [
      { x: 0.7, z: -0.1, w: 5.6, d: 3.4, y: -0.22 },
    ],
    walls: [
      ...rectBorderWalls(0, 0, 7.0, 16.0, -0.02, 'oak', 0.38, 0.58, 0.74),
      // Low center timber hurdle standing across the moat lip (easily cleared by jump!)
      rail(0.6, 1.45, 3.8, 0, 0, 'cream', 0.24, 0.42, 0.78),
      rail(-2.6, -7.1, 2.0, Math.PI / 4, 0, 'cream'),
      rail(2.6, -7.1, 2.0, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: 0, z: -3.9, radius: 0.44, height: 0.58, restitution: 0.9, kind: 'stone' },
    ],
    movingBumpers: [],
    rotatingBars: [],
    jumpPads: [
      { x: 0.5, z: 2.55, yBase: 0, w: 2.0, d: 1.35, jumpVy: 7.4, boostDirX: 0, boostDirZ: -1, boostSpeed: 8.4 },
    ],
    props: [
      { kind: 'lilypad', x: 0.2, z: -0.2, y: -0.2, scale: 1.05 },
      { kind: 'lilypad', x: 1.8, z: 0.5, y: -0.2, scale: 0.85 },
      { kind: 'pagodaRoof', x: -4.4, z: -0.2, y: -0.05, scale: 0.88 },
      { kind: 'cypress', x: 4.4, z: -5.8, y: -0.05, scale: 1.08 },
      { kind: 'lantern', x: -4.3, z: 4.6, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 4.3, z: 4.6, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 35: Gravity Well (Par 3) — Attractor magnetic curve shot ────────────
  {
    id: 35,
    name: 'Çekim Kuyusu',
    subtitle: 'Mavi manyetik alanın yanından gönder, çekim kuvveti topu deliğe kıvırsın.',
    theme: 'clockwork',
    par: 3,
    tableW: 11.8,
    tableD: 16.4,
    tee: { x: -2.4, z: 6.0, y: 0 },
    cup: { x: 2.2, z: -5.5, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 9.0, d: 14.4, y: 0, kind: 'turf' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 9.0, 14.4, 0, 'brass', 0.42, 0.62, 0.86),
      rail(-3.4, -6.1, 2.6, Math.PI / 4, 0, 'cream'),
      rail(3.4, -6.1, 2.6, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: -1.8, z: -3.0, radius: 0.48, height: 0.65, restitution: 0.98, kind: 'brass' },
      { x: 2.8, z: 2.2, radius: 0.48, height: 0.65, restitution: 0.98, kind: 'terracotta' },
    ],
    movingBumpers: [],
    rotatingBars: [],
    forceFields: [
      { x: 0.2, z: -0.3, yBase: 0, radius: 3.3, kind: 'attract', strength: 13.5 },
      { x: 1.5, z: -3.9, yBase: 0, radius: 2.1, kind: 'attract', strength: 8.5 },
    ],
    props: [
      { kind: 'clockTower', x: 5.2, z: -6.0, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: -5.2, z: 4.0, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: -5.2, z: -3.6, y: -0.05, scale: 0.95 },
      { kind: 'hedgeBall', x: 5.2, z: 1.8, y: -0.05, scale: 0.95 },
      { kind: 'crate', x: 5.2, z: 5.0, y: -0.05, scale: 0.92 },
    ],
  },

  // ── HOLE 36: Vortex Alley (Par 3) — Alternating repulsor whirlpools ──────────
  {
    id: 36,
    name: 'Girdap Koridoru',
    subtitle: 'Bakır itici bobinler topu savururken kumtaşı duvarlardan yararlan.',
    theme: 'dunes',
    par: 3,
    tableW: 11.4,
    tableD: 16.8,
    tee: { x: 0, z: 6.3, y: 0 },
    cup: { x: 0, z: -6.0, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 8.6, d: 14.8, y: 0, kind: 'turf' },
      { x: -3.1, z: 0, w: 1.5, d: 3.2, y: 0.015, kind: 'sand' },
      { x: 3.1, z: 0, w: 1.5, d: 3.2, y: 0.015, kind: 'sand' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 8.6, 14.8, 0, 'stone', 0.44, 0.62, 0.88),
      rail(-3.2, -6.3, 2.5, Math.PI / 4, 0, 'brick'),
      rail(3.2, -6.3, 2.5, -Math.PI / 4, 0, 'brick'),
    ],
    bumpers: [],
    movingBumpers: [
      { x: 0, z: -4.2, radius: 0.42, height: 0.62, dx: 2.2, dz: 0, speed: 1.6, phase: 0, restitution: 0.92, kind: 'beetle' },
    ],
    rotatingBars: [],
    forceFields: [
      { x: -1.4, z: 2.0, yBase: 0, radius: 2.55, kind: 'repel', strength: 13.0 },
      { x: 1.4, z: -1.6, yBase: 0, radius: 2.55, kind: 'repel', strength: 13.0 },
    ],
    props: [
      { kind: 'cactus', x: -5.1, z: 4.5, y: -0.05, scale: 1.1 },
      { kind: 'cactus', x: 5.1, z: -4.5, y: -0.05, scale: 1.05 },
      { kind: 'rock', x: -5.1, z: -4.0, y: -0.05, scale: 1.2 },
      { kind: 'rock', x: 5.1, z: 3.2, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: -5.0, z: 0, y: -0.05, scale: 0.92 },
      { kind: 'lantern', x: 5.0, z: 0, y: -0.05, scale: 0.92 },
    ],
  },

  // ── HOLE 37: Cross-Slope Canyon (Par 4) — Sideways axis:'x' ramps! ───────────
  {
    id: 37,
    name: 'Yan Rampa Kanyonu',
    subtitle: 'Üst terasa ulaşmak için iki yatay yan rampadan sırayla tırman.',
    theme: 'terrace',
    par: 4,
    tableW: 16.8,
    tableD: 15.2,
    tee: { x: -4.8, z: 4.8, y: 0 },
    cup: { x: 4.8, z: -4.8, y: 0.9 },
    aimHintYaw: 0.25,
    surfaces: [
      // West low terrace (x: -6.4..-2.4, y=0)
      { x: -4.4, z: 2.0, w: 4.0, d: 8.6, y: 0, kind: 'turf' },
      // Mid central terrace (x: -0.4..+2.4? Let's make exact clean seams!)
      // West deck: x ∈ [-6.2, -2.6] (w=3.6, cx=-4.4), z ∈ [-6.2, +6.2] (d=12.4)
      { x: -4.4, z: -4.2, w: 3.6, d: 4.0, y: 0, kind: 'turf' },
      // Central elevated plateau (x ∈ [-0.6, +2.2], w=2.8, cx=0.8, y=0.45)
      { x: 0.8, z: 0.0, w: 2.8, d: 12.4, y: 0.45, kind: 'turf' },
      // East upper sanctuary (x ∈ [4.2, 6.6], w=2.4, cx=5.4, y=0.9)
      { x: 5.4, z: 0.0, w: 2.4, d: 12.4, y: 0.9, kind: 'turf' },
      // Extra south fill under west ramp approach
      { x: -4.4, z: 4.2, w: 3.6, d: 4.0, y: 0, kind: 'turf' },
    ],
    ramps: [
      // Lateral X ramp 1: x ∈ [-2.6, -0.6] (w=2.0, cx=-1.6), rises from y=0 (west) to y=0.45 (east)
      { x: -1.6, z: 2.6, w: 2.0, d: 4.2, yStart: 0, yEnd: 0.45, axis: 'x', kind: 'stone' },
      // Lateral X ramp 2: x ∈ [2.2, 4.2] (w=2.0, cx=3.2), rises from y=0.45 (west) to y=0.9 (east)
      { x: 3.2, z: -2.6, w: 2.0, d: 4.2, yStart: 0.45, yEnd: 0.9, axis: 'x', kind: 'wood' },
    ],
    waterZones: [],
    walls: [
      // West border
      rail(-6.41, 0, 12.8, Math.PI / 2, 0, 'hedge'),
      rail(-4.4, 6.41, 4.0, 0, 0, 'hedge'),
      rail(-4.4, -6.41, 4.0, 0, 0, 'hedge'),
      // Blocking walls along seam where ramp 1 is absent (z: -6.2..+0.5 and +4.7..+6.2)
      rail(-2.5, -2.85, 6.7, Math.PI / 2, 0.2, 'stone', 0.36, 0.8),
      rail(-2.5, 5.45, 1.5, Math.PI / 2, 0.2, 'stone', 0.36, 0.8),
      // Mid deck north/south borders
      rail(0.8, 6.41, 3.2, 0, 0.45, 'hedge'),
      rail(0.8, -6.41, 3.2, 0, 0.45, 'hedge'),
      // Blocking walls along seam where ramp 2 is absent (z: -6.2..-4.7 and -0.5..+6.2)
      rail(2.3, -5.45, 1.5, Math.PI / 2, 0.65, 'stone', 0.36, 0.8),
      rail(2.3, 2.85, 6.7, Math.PI / 2, 0.65, 'stone', 0.36, 0.8),
      // East border
      rail(6.81, 0, 12.8, Math.PI / 2, 0.9, 'hedge'),
      rail(5.4, 6.41, 2.8, 0, 0.9, 'hedge'),
      rail(5.4, -6.41, 2.8, 0, 0.9, 'hedge'),
      // North-east funnel
      rail(5.85, -5.55, 1.8, -Math.PI / 4, 0.9, 'cream'),
    ],
    bumpers: [
      { x: 0.8, z: -2.6, yBase: 0.45, radius: 0.44, height: 0.6, restitution: 0.9, kind: 'stone' },
    ],
    movingBumpers: [
      { x: -4.4, z: -0.6, yBase: 0, radius: 0.38, height: 0.56, dx: 0, dz: 1.8, speed: 1.45, phase: 0, restitution: 0.9, kind: 'topiary' },
    ],
    rotatingBars: [],
    props: [
      { kind: 'cypress', x: -7.1, z: -5.4, y: -0.05, scale: 1.1 },
      { kind: 'cypress', x: 7.4, z: -5.8, y: -0.05, scale: 1.15 },
      { kind: 'lantern', x: -7.0, z: 2.6, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 7.3, z: 2.6, y: -0.05, scale: 0.95 },
      { kind: 'flowerBed', x: -7.0, z: -1.5, y: -0.05, scale: 0.9 },
      { kind: 'flowerBed', x: 7.3, z: -1.5, y: -0.05, scale: 0.9 },
    ],
  },

  // ── HOLE 38: Pinball Parlor (Par 3) — High-elasticity brass bounce arena ─────
  {
    id: 38,
    name: 'Langırt Salonu',
    subtitle: 'Süper esnek pirinç duvarlar ve beş tamponla kinetik bir sektirme şöleni.',
    theme: 'clockwork',
    par: 3,
    tableW: 11.8,
    tableD: 16.4,
    tee: { x: 0, z: 6.2, y: 0 },
    cup: { x: 0, z: -6.0, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 9.0, d: 14.4, y: 0, kind: 'turf' },
      { x: 0, z: 3.4, w: 2.2, d: 1.8, y: 0.015, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 13.0 },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 9.0, 14.4, 0, 'brass', 0.44, 0.65, 1.24),
      // Four high-bounce corner slingshots
      rail(-3.2, -5.9, 3.4, Math.PI / 4, 0, 'brick', 0.42, 0.65, 1.28),
      rail(3.2, -5.9, 3.4, -Math.PI / 4, 0, 'brick', 0.42, 0.65, 1.28),
      rail(-3.4, 5.9, 2.8, -Math.PI / 4, 0, 'brick', 0.42, 0.65, 1.2),
      rail(3.4, 5.9, 2.8, Math.PI / 4, 0, 'brick', 0.42, 0.65, 1.2),
    ],
    bumpers: [
      { x: -2.1, z: 0.6, radius: 0.62, height: 0.72, restitution: 1.32, kind: 'brass' },
      { x: 2.1, z: 0.6, radius: 0.62, height: 0.72, restitution: 1.32, kind: 'brass' },
      { x: 0, z: -1.4, radius: 0.66, height: 0.74, restitution: 1.35, kind: 'terracotta' },
      { x: -2.4, z: -3.5, radius: 0.5, height: 0.7, restitution: 1.26, kind: 'brass' },
      { x: 2.4, z: -3.5, radius: 0.5, height: 0.7, restitution: 1.26, kind: 'brass' },
    ],
    movingBumpers: [],
    rotatingBars: [],
    props: [
      { kind: 'clockTower', x: -5.2, z: -6.2, y: -0.05, scale: 1.05 },
      { kind: 'clockTower', x: 5.2, z: -6.2, y: -0.05, scale: 0.9 },
      { kind: 'lantern', x: -5.1, z: 2.4, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 5.1, z: 2.4, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 39: Hurdle Run (Par 3) — Sequential twin spring jump pads ───────────
  {
    id: 39,
    name: 'Engel Koşusu',
    subtitle: 'Çitlerin ve kum hendeklerinin üzerinden art arda iki yaylı sıçrayış yap.',
    theme: 'meadow',
    par: 3,
    tableW: 10.0,
    tableD: 19.0,
    tee: { x: 0, z: 7.4, y: 0 },
    cup: { x: 0, z: -7.2, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 6.8, d: 16.8, y: 0, kind: 'turf' },
      { x: 0, z: 2.6, w: 6.6, d: 2.0, y: 0.015, kind: 'sand' },
      { x: 0, z: -2.8, w: 6.6, d: 2.0, y: 0.015, kind: 'sand' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 6.8, 16.8, 0, 'oak', 0.42, 0.62, 0.78),
      // Low full-width hurdles meant to be hopped with the spring pads!
      rail(0, 3.8, 6.4, 0, 0, 'cream', 0.24, 0.4, 0.8),
      rail(0, -1.6, 6.4, 0, 0, 'cream', 0.24, 0.4, 0.8),
      rail(-2.6, -7.5, 2.0, Math.PI / 4, 0, 'cream'),
      rail(2.6, -7.5, 2.0, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: -1.7, z: -5.2, radius: 0.4, height: 0.56, restitution: 0.9, kind: 'terracotta' },
      { x: 1.7, z: -5.2, radius: 0.4, height: 0.56, restitution: 0.9, kind: 'terracotta' },
    ],
    movingBumpers: [],
    rotatingBars: [],
    jumpPads: [
      { x: 0, z: 5.0, yBase: 0, w: 2.4, d: 1.25, jumpVy: 6.8, boostDirX: 0, boostDirZ: -1, boostSpeed: 7.4 },
      { x: 0, z: -0.4, yBase: 0, w: 2.4, d: 1.25, jumpVy: 6.8, boostDirX: 0, boostDirZ: -1, boostSpeed: 7.4 },
    ],
    props: [
      { kind: 'cypress', x: -4.2, z: -6.8, y: -0.05, scale: 1.1 },
      { kind: 'cypress', x: 4.2, z: -6.8, y: -0.05, scale: 1.1 },
      { kind: 'flowerBed', x: -4.2, z: 2.6, y: -0.05, scale: 0.92 },
      { kind: 'flowerBed', x: 4.2, z: -2.8, y: -0.05, scale: 0.92 },
      { kind: 'lantern', x: -4.1, z: -0.4, y: -0.05, scale: 0.9 },
      { kind: 'lantern', x: 4.1, z: 5.0, y: -0.05, scale: 0.9 },
      { kind: 'bench', x: 4.25, z: 7.0, y: -0.05, rotation: -Math.PI / 2, scale: 0.9 },
    ],
  },

  // ── HOLE 40: Glacier Slalom (Par 4) — S-bend ice track over harbor water ─────
  {
    id: 40,
    name: 'Buzul Slalomu',
    subtitle: 'Liman sularına kaymadan buzlu S virajında duvarlardan destek al.',
    theme: 'harbor',
    par: 4,
    tableW: 13.8,
    tableD: 18.6,
    tee: { x: -3.2, z: 7.1, y: 0 },
    cup: { x: 3.0, z: -6.9, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: -3.2, z: 5.6, w: 3.8, d: 4.8, y: 0, kind: 'turf' },
      { x: -0.2, z: 2.2, w: 9.8, d: 3.2, y: 0, kind: 'ice' },
      { x: 2.8, z: -1.1, w: 3.8, d: 4.2, y: 0, kind: 'ice' },
      { x: 0.0, z: -3.6, w: 9.6, d: 2.8, y: 0, kind: 'ice' },
      { x: 3.0, z: -6.4, w: 4.0, d: 3.4, y: 0, kind: 'turf' },
    ],
    ramps: [],
    waterZones: [
      { x: 0, z: 0, w: 11.4, d: 16.4, y: -0.22 },
    ],
    walls: [
      ...rectBorderWalls(0, 0, 11.4, 16.4, -0.02, 'oak', 0.38, 0.56, 0.8),
      // Banking walls guiding the S-curve turns
      rail(-5.1, 2.0, 2.8, Math.PI / 4, 0, 'cream', 0.32, 0.5, 0.9),
      rail(4.5, 2.1, 2.8, -Math.PI / 4, 0, 'cream', 0.32, 0.5, 0.9),
      rail(-4.5, -3.5, 2.6, Math.PI / 4, 0, 'cream', 0.32, 0.5, 0.9),
      rail(4.5, -7.2, 2.0, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: 0.6, z: 2.2, radius: 0.42, height: 0.58, restitution: 0.92, kind: 'stone' },
      { x: -1.0, z: -3.6, radius: 0.42, height: 0.58, restitution: 0.92, kind: 'stone' },
    ],
    movingBumpers: [],
    rotatingBars: [],
    props: [
      { kind: 'lighthouse', x: -4.2, z: -6.4, y: -0.05, scale: 1.05 },
      { kind: 'lilypad', x: 2.8, z: 5.5, y: -0.2, scale: 1.0 },
      { kind: 'lilypad', x: -2.4, z: -0.9, y: -0.2, scale: 0.9 },
      { kind: 'lantern', x: 6.1, z: -2.0, y: -0.05, scale: 0.95 },
      { kind: 'crate', x: -6.1, z: 5.2, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 41: Escalator Keep (Par 4) — Opposing uphill/downhill conveyor lanes
  {
    id: 41,
    name: 'Yürüyen Kale',
    subtitle: 'Soldaki yukarı bandı yakala; sağdaki geri iten banttan uzak dur!',
    theme: 'windmill',
    par: 4,
    tableW: 11.6,
    tableD: 18.8,
    tee: { x: 0, z: 7.3, y: 0 },
    cup: { x: 0, z: -6.6, y: 0.55 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 5.2, w: 8.0, d: 6.0, y: 0, kind: 'turf' },
      // Left lane pushes UP (-Z) fast
      { x: -2.2, z: 4.5, w: 2.8, d: 4.2, y: 0.015, kind: 'conveyor', conveyorDirX: 0, conveyorDirZ: -1, conveyorSpeed: 6.8 },
      // Right lane pushes DOWN (+Z) resisting your shot!
      { x: 2.2, z: 4.5, w: 2.8, d: 4.2, y: 0.015, kind: 'conveyor', conveyorDirX: 0, conveyorDirZ: 1, conveyorSpeed: 5.4 },
      { x: 0, z: -5.0, w: 8.0, d: 6.4, y: 0.55, kind: 'turf' },
    ],
    ramps: [
      { x: 0, z: 0.2, w: 5.2, d: 4.0, yStart: 0, yEnd: 0.55, axis: 'z', kind: 'wood' },
    ],
    waterZones: [],
    walls: [
      rail(0, 8.41, 8.84, 0, 0, 'oak'),
      rail(-4.21, 5.2, 6.0, Math.PI / 2, 0, 'oak'),
      rail(4.21, 5.2, 6.0, Math.PI / 2, 0, 'oak'),
      rail(-3.3, 2.2, 1.4, 0, 0, 'cream'),
      rail(3.3, 2.2, 1.4, 0, 0, 'cream'),
      // Dividing bumper strip between opposing belts
      rail(0, 4.5, 3.6, Math.PI / 2, 0, 'brass', 0.34, 0.52, 0.85),
      rail(-2.78, 0.2, 4.0, Math.PI / 2, 0.28, 'oak', 0.36, 0.85),
      rail(2.78, 0.2, 4.0, Math.PI / 2, 0.28, 'oak', 0.36, 0.85),
      rail(-3.3, -1.8, 1.4, 0, 0.55, 'cream'),
      rail(3.3, -1.8, 1.4, 0, 0.55, 'cream'),
      rail(-4.21, -5.0, 6.4, Math.PI / 2, 0.55, 'oak'),
      rail(4.21, -5.0, 6.4, Math.PI / 2, 0.55, 'oak'),
      rail(0, -8.41, 8.84, 0, 0.55, 'oak'),
      rail(-3.1, -7.4, 2.2, Math.PI / 4, 0.55, 'cream'),
      rail(3.1, -7.4, 2.2, -Math.PI / 4, 0.55, 'cream'),
    ],
    bumpers: [
      { x: -1.9, z: -4.8, yBase: 0.55, radius: 0.42, height: 0.56, restitution: 0.9, kind: 'stone' },
      { x: 1.9, z: -4.8, yBase: 0.55, radius: 0.42, height: 0.56, restitution: 0.9, kind: 'stone' },
    ],
    movingBumpers: [],
    rotatingBars: [
      { x: 0, z: -1.45, yBase: 0.55, bladeRadius: 1.95, thickness: 0.32, hubHeight: 1.98, blades: 4, speed: 1.38, phase: 0.2, style: 'windmill' },
    ],
    props: [
      { kind: 'windmillHouse', x: 0, z: -2.4, y: 0.55, scale: 1.0 },
      { kind: 'cypress', x: -4.9, z: -6.4, y: -0.05, scale: 1.12 },
      { kind: 'cypress', x: 4.9, z: -5.8, y: -0.05, scale: 1.02 },
      { kind: 'lantern', x: -4.8, z: 2.2, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 4.8, z: 2.2, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 42: Portal Maze (Par 4) — Dual color-coded portal network ───────────
  {
    id: 42,
    name: 'Portal Labirenti',
    subtitle: 'Üç çitli oda arasında Altın ekspres portalı ya da Turkuaz yolu seç.',
    theme: 'willow',
    par: 4,
    tableW: 12.6,
    tableD: 17.6,
    tee: { x: 0, z: 6.8, y: 0 },
    cup: { x: 0, z: -6.6, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 5.2, w: 9.6, d: 4.8, y: 0, kind: 'turf' },
      { x: 0, z: 0.0, w: 9.6, d: 4.8, y: 0, kind: 'turf' },
      { x: 0, z: -5.2, w: 9.6, d: 4.8, y: 0, kind: 'turf' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 9.6, 15.2, 0, 'oak', 0.42, 0.62, 0.78),
      // Horizontal dividers forming 3 isolated garden rooms
      rail(0, 2.6, 9.6, 0, 0, 'hedge', 0.56, 0.92, 0.7),
      rail(0, -2.6, 9.6, 0, 0, 'hedge', 0.56, 0.92, 0.7),
      rail(-3.8, -6.8, 2.2, Math.PI / 4, 0, 'cream'),
      rail(3.8, -6.8, 2.2, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: 0, z: 0, radius: 0.55, height: 0.65, restitution: 0.95, kind: 'stone' },
    ],
    movingBumpers: [
      { x: 0, z: -4.4, radius: 0.4, height: 0.6, dx: 2.6, dz: 0, speed: 1.55, phase: 0, restitution: 0.92, kind: 'topiary' },
    ],
    rotatingBars: [],
    portals: [
      // Teal pair: left of room 1 -> right of room 2
      { id: 'p42-a', color: 'teal', a: { x: -3.0, z: 4.4, y: 0 }, b: { x: 3.0, z: 0.4, y: 0 }, radius: 0.6, oneWay: true, exitDirX: -0.9, exitDirZ: -0.4, exitMinSpeed: 5.5 },
      // Gold pair: right of room 1 -> direct jump to left of room 3 (riskier moving guard!)
      { id: 'p42-b', color: 'gold', a: { x: 3.0, z: 4.4, y: 0 }, b: { x: -3.0, z: -4.4, y: 0 }, radius: 0.56, oneWay: true, exitDirX: 0.75, exitDirZ: -0.66, exitMinSpeed: 5.2 },
      // Violet pair: left of room 2 -> right of room 3
      { id: 'p42-c', color: 'violet', a: { x: -3.0, z: -0.2, y: 0 }, b: { x: 3.0, z: -5.4, y: 0 }, radius: 0.6, oneWay: true, exitDirX: -0.85, exitDirZ: -0.5, exitMinSpeed: 5.0 },
    ],
    props: [
      { kind: 'mushroom', x: -5.5, z: 4.6, y: -0.05, scale: 1.0 },
      { kind: 'mushroom', x: 5.5, z: -1.4, y: -0.05, scale: 0.92 },
      { kind: 'pine', x: -5.5, z: -5.8, y: -0.05, scale: 1.05 },
      { kind: 'pine', x: 5.5, z: -5.8, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: -5.4, z: 0, y: -0.05, scale: 0.92 },
      { kind: 'lantern', x: 5.4, z: 0, y: -0.05, scale: 0.92 },
    ],
  },

  // ── HOLE 43: Split Island Leap (Par 4) — Three floating islands + ferry ──────
  {
    id: 43,
    name: 'Ada Sıçraması',
    subtitle: 'Geniş koi havuzu üzerindeki üç yüzen adadan zıplayarak feribotu geç.',
    theme: 'bridges',
    par: 4,
    tableW: 11.8,
    tableD: 20.4,
    tee: { x: 0, z: 7.9, y: 0 },
    cup: { x: 0, z: -7.6, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      // South island
      { x: 0, z: 6.7, w: 6.2, d: 4.6, y: 0, kind: 'turf' },
      // Middle island (offset slightly right!)
      { x: 1.2, z: 0.0, w: 5.2, d: 4.0, y: 0.25, kind: 'wood' },
      // North cup island
      { x: 0, z: -6.7, w: 6.2, d: 4.6, y: 0, kind: 'turf' },
    ],
    ramps: [],
    waterZones: [
      { x: 0, z: 0, w: 9.2, d: 18.2, y: -0.22 },
    ],
    walls: [
      ...rectBorderWalls(0, 0, 9.2, 18.2, -0.02, 'oak', 0.38, 0.56, 0.72),
      rail(-2.4, -8.1, 2.0, Math.PI / 4, 0, 'cream'),
      rail(2.4, -8.1, 2.0, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: -0.2, z: 0.0, yBase: 0.25, radius: 0.42, height: 0.56, restitution: 0.9, kind: 'stone' },
    ],
    movingBumpers: [
      { x: 0, z: -5.4, yBase: 0, radius: 0.42, height: 0.58, dx: 2.0, dz: 0, speed: 1.7, phase: 0, restitution: 0.92, kind: 'ferry', shape: 'block', blockW: 1.2, blockD: 0.48 },
    ],
    rotatingBars: [],
    jumpPads: [
      { x: 0.8, z: 5.05, yBase: 0, w: 1.9, d: 1.2, jumpVy: 7.4, boostDirX: 0.14, boostDirZ: -0.99, boostSpeed: 8.6 },
      { x: 0.9, z: -1.35, yBase: 0.25, w: 1.9, d: 1.2, jumpVy: 7.2, boostDirX: -0.22, boostDirZ: -0.97, boostSpeed: 8.2 },
    ],
    props: [
      { kind: 'lilypad', x: -2.8, z: 2.8, y: -0.2, scale: 1.15 },
      { kind: 'lilypad', x: 2.9, z: -3.2, y: -0.2, scale: 1.05 },
      { kind: 'lilypad', x: -2.8, z: -2.8, y: -0.2, scale: 0.9 },
      { kind: 'pagodaRoof', x: 5.2, z: 0, y: -0.05, scale: 0.86 },
      { kind: 'lantern', x: -5.1, z: 5.0, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: -5.1, z: -5.0, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 44: Orbit Sanctuary (Par 3) — Central ring-fortress cup ─────────────
  {
    id: 44,
    name: 'Yörünge Sunağı',
    subtitle: 'Dönen pirinç kolu kollayıp merkez deliği saran tampon çemberini aş.',
    theme: 'conservatory',
    par: 3,
    tableW: 12.6,
    tableD: 12.6,
    tee: { x: 0, z: 4.5, y: 0 },
    cup: { x: 0, z: 0.0, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 10.4, d: 10.4, y: 0, kind: 'turf' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 10.4, 10.4, 0, 'brass', 0.44, 0.62, 0.86),
      // Octagonal corner walls shaping a circular arena
      rail(-4.1, -4.1, 3.2, Math.PI / 4, 0, 'cream', 0.42, 0.62, 0.9),
      rail(4.1, -4.1, 3.2, -Math.PI / 4, 0, 'cream', 0.42, 0.62, 0.9),
      rail(-4.1, 4.1, 3.2, -Math.PI / 4, 0, 'cream', 0.42, 0.62, 0.9),
      rail(4.1, 4.1, 3.2, Math.PI / 4, 0, 'cream', 0.42, 0.62, 0.9),
    ],
    bumpers: [
      // Ring of 6 brass pillars encircling the cup with fair gaps
      { x: 0, z: -2.55, radius: 0.44, height: 0.64, restitution: 0.98, kind: 'brass' },
      { x: 2.2, z: -1.28, radius: 0.44, height: 0.64, restitution: 0.98, kind: 'brass' },
      { x: 2.2, z: 1.28, radius: 0.44, height: 0.64, restitution: 0.98, kind: 'brass' },
      { x: -2.2, z: 1.28, radius: 0.44, height: 0.64, restitution: 0.98, kind: 'brass' },
      { x: -2.2, z: -1.28, radius: 0.44, height: 0.64, restitution: 0.98, kind: 'brass' },
    ],
    movingBumpers: [],
    rotatingBars: [
      { x: 0, z: 0, yBase: 0, bladeRadius: 1.55, thickness: 0.24, hubHeight: 0.25, blades: 1, speed: 1.55, phase: 0, style: 'clockwork' },
    ],
    props: [
      { kind: 'cypress', x: -5.4, z: -4.8, y: -0.05, scale: 1.05 },
      { kind: 'cypress', x: 5.4, z: -4.8, y: -0.05, scale: 1.05 },
      { kind: 'lantern', x: -5.4, z: 4.8, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 5.4, z: 4.8, y: -0.05, scale: 0.95 },
      { kind: 'flowerBed', x: -5.5, z: 0, y: -0.05, scale: 0.95 },
      { kind: 'flowerBed', x: 5.5, z: 0, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 45: Switchback Chute (Par 4) — 180° hairpin U-turn ──────────────────
  {
    id: 45,
    name: 'U Dönüşü',
    subtitle: 'Kumtaşı virajdan 180 derece dön — delik hemen başlangıcın yanında!',
    theme: 'dunes',
    par: 4,
    tableW: 12.6,
    tableD: 16.4,
    tee: { x: -2.6, z: 5.6, y: 0 },
    cup: { x: 2.6, z: 5.5, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 9.6, d: 14.0, y: 0, kind: 'turf' },
      { x: -2.6, z: 1.2, w: 2.0, d: 2.2, y: 0.015, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 10.5 },
      { x: 2.6, z: 1.2, w: 1.8, d: 2.0, y: 0.015, kind: 'sand' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 9.6, 14.0, 0, 'stone', 0.44, 0.62, 0.88),
      // Central spine forcing full 180° U-turn at north end
      rail(0, 1.9, 10.2, Math.PI / 2, 0, 'brick', 0.6, 0.72, 0.86),
      // Double 45° curved backstop mirrors at north end
      rail(-3.55, -5.75, 3.2, Math.PI / 4, 0, 'brick', 0.44, 0.64, 0.94),
      rail(3.55, -5.75, 3.2, -Math.PI / 4, 0, 'brick', 0.44, 0.64, 0.94),
    ],
    bumpers: [
      { x: 0, z: -4.2, radius: 0.48, height: 0.64, restitution: 0.96, kind: 'terracotta' },
    ],
    movingBumpers: [
      { x: 2.6, z: -1.8, radius: 0.42, height: 0.62, dx: 1.65, dz: 0, speed: 1.65, phase: 0.3, restitution: 0.94, kind: 'beetle' },
    ],
    rotatingBars: [],
    props: [
      { kind: 'cactus', x: -5.6, z: 3.4, y: -0.05, scale: 1.1 },
      { kind: 'cactus', x: 5.6, z: -2.8, y: -0.05, scale: 0.95 },
      { kind: 'rock', x: -5.5, z: -4.8, y: -0.05, scale: 1.2 },
      { kind: 'rock', x: 5.5, z: 4.2, y: -0.05, scale: 1.05 },
      { kind: 'lantern', x: -5.5, z: -0.5, y: -0.05, scale: 0.9 },
      { kind: 'lantern', x: 5.5, z: 0.5, y: -0.05, scale: 0.9 },
    ],
  },

  // ── HOLE 46: Frozen Windmill (Par 4) — Ice ramp + cross-conveyor + windmill ──
  {
    id: 46,
    name: 'Buz Değirmeni',
    subtitle: 'Buzlu rampadan ters dönen kanatların arasından kayan üst güverteye geç.',
    theme: 'windmill',
    par: 4,
    tableW: 11.2,
    tableD: 18.4,
    tee: { x: 0, z: 7.0, y: 0 },
    cup: { x: 0, z: -6.2, y: 0.55 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 4.5, w: 7.2, d: 6.8, y: 0, kind: 'ice' },
      { x: 0, z: -4.9, w: 7.2, d: 6.0, y: 0.55, kind: 'ice' },
      { x: 0, z: -3.6, w: 7.0, d: 1.8, y: 0.565, kind: 'conveyor', conveyorDirX: -1, conveyorDirZ: 0, conveyorSpeed: 4.8 },
    ],
    ramps: [
      { x: 0, z: -0.4, w: 4.6, d: 3.0, yStart: 0, yEnd: 0.55, axis: 'z', kind: 'ice' },
    ],
    waterZones: [],
    walls: [
      rail(0, 8.11, 8.04, 0, 0, 'stone'),
      rail(-3.81, 4.5, 6.8, Math.PI / 2, 0, 'stone'),
      rail(3.81, 4.5, 6.8, Math.PI / 2, 0, 'stone'),
      rail(-3.0, 1.1, 1.4, 0, 0, 'cream'),
      rail(3.0, 1.1, 1.4, 0, 0, 'cream'),
      rail(-2.48, -0.4, 3.0, Math.PI / 2, 0.28, 'stone', 0.36, 0.85),
      rail(2.48, -0.4, 3.0, Math.PI / 2, 0.28, 'stone', 0.36, 0.85),
      rail(-3.0, -1.9, 1.4, 0, 0.55, 'cream'),
      rail(3.0, -1.9, 1.4, 0, 0.55, 'cream'),
      rail(-3.81, -4.9, 6.0, Math.PI / 2, 0.55, 'stone'),
      rail(3.81, -4.9, 6.0, Math.PI / 2, 0.55, 'stone'),
      rail(0, -8.11, 8.04, 0, 0.55, 'stone'),
      rail(-2.8, -7.2, 2.2, Math.PI / 4, 0.55, 'cream'),
      rail(2.8, -7.2, 2.2, -Math.PI / 4, 0.55, 'cream'),
    ],
    bumpers: [],
    movingBumpers: [],
    rotatingBars: [
      { x: 0, z: -1.48, yBase: 0.55, bladeRadius: 1.9, thickness: 0.34, hubHeight: 1.98, blades: 4, speed: -1.52, phase: 0.4, style: 'windmill' },
    ],
    props: [
      { kind: 'windmillHouse', x: 0, z: -2.4, y: 0.55, scale: 1.0 },
      { kind: 'pine', x: -4.6, z: -6.2, y: -0.05, scale: 1.15 },
      { kind: 'pine', x: 4.6, z: 4.8, y: -0.05, scale: 1.05 },
      { kind: 'rock', x: 4.7, z: -4.8, y: -0.05, scale: 1.1 },
      { kind: 'lantern', x: -4.5, z: -2.2, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 47: Funnel & Chasm (Par 4) — Repulsors guarding narrow skywalk ──────
  {
    id: 47,
    name: 'Huni ve Uçurum',
    subtitle: 'İkiz itici girdaplar arasından dar ahşap köprüye nişan al.',
    theme: 'terrace',
    par: 4,
    tableW: 11.4,
    tableD: 18.8,
    tee: { x: 0, z: 7.3, y: 0 },
    cup: { x: 0, z: -7.1, y: 0.45 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 5.5, w: 8.2, d: 5.2, y: 0, kind: 'turf' },
      { x: 0, z: 0.0, w: 2.8, d: 4.2, y: 0.45, kind: 'wood' },
      { x: 0, z: -5.6, w: 7.8, d: 5.0, y: 0.45, kind: 'turf' },
    ],
    ramps: [
      { x: 0, z: 2.5, w: 2.8, d: 0.8, yStart: 0, yEnd: 0.45, axis: 'z', kind: 'stone' },
    ],
    waterZones: [
      { x: -3.2, z: -0.2, w: 3.4, d: 5.6, y: -0.22 },
      { x: 3.2, z: -0.2, w: 3.4, d: 5.6, y: -0.22 },
    ],
    walls: [
      rail(0, 8.31, 8.84, 0, 0, 'hedge'),
      rail(-4.31, 5.5, 5.2, Math.PI / 2, 0, 'hedge'),
      rail(4.31, 5.5, 5.2, Math.PI / 2, 0, 'hedge'),
      // Funnel walls directing shots onto the narrow skywalk
      rail(-2.95, 3.65, 3.0, Math.PI / 5, 0, 'stone', 0.4, 0.62, 0.84),
      rail(2.95, 3.65, 3.0, -Math.PI / 5, 0, 'stone', 0.4, 0.62, 0.84),
      rail(-4.11, -5.6, 5.0, Math.PI / 2, 0.45, 'hedge'),
      rail(4.11, -5.6, 5.0, Math.PI / 2, 0.45, 'hedge'),
      rail(0, -8.31, 8.64, 0, 0.45, 'hedge'),
      rail(-3.0, -7.2, 2.2, Math.PI / 4, 0.45, 'cream'),
      rail(3.0, -7.2, 2.2, -Math.PI / 4, 0.45, 'cream'),
    ],
    bumpers: [],
    movingBumpers: [
      { x: 0, z: -4.8, yBase: 0.45, radius: 0.4, height: 0.58, dx: 2.3, dz: 0, speed: 1.7, phase: 0, restitution: 0.92, kind: 'topiary' },
    ],
    rotatingBars: [],
    forceFields: [
      { x: -2.0, z: -0.1, yBase: 0.45, radius: 2.2, kind: 'repel', strength: 9.5 },
      { x: 2.0, z: -0.1, yBase: 0.45, radius: 2.2, kind: 'repel', strength: 9.5 },
    ],
    props: [
      { kind: 'lilypad', x: -3.2, z: -0.4, y: -0.2, scale: 1.0 },
      { kind: 'lilypad', x: 3.1, z: 0.8, y: -0.2, scale: 0.92 },
      { kind: 'cypress', x: -4.9, z: -6.4, y: -0.05, scale: 1.15 },
      { kind: 'cypress', x: 4.9, z: -6.4, y: -0.05, scale: 1.15 },
      { kind: 'lantern', x: -4.8, z: 4.8, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 4.8, z: 4.8, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 48: Bumper Roulette (Par 4) — 4 spinning gears + 3 sweepers ─────────
  {
    id: 48,
    name: 'Tampon Ruleti',
    subtitle: 'Dört dönen saat kolu ve üç süpürücü piston kraliyet deliğini savunuyor.',
    theme: 'clockwork',
    par: 4,
    tableW: 12.8,
    tableD: 18.2,
    tee: { x: 0, z: 7.1, y: 0 },
    cup: { x: 0, z: -6.9, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 9.8, d: 16.0, y: 0, kind: 'turf' },
      { x: 0, z: 4.8, w: 2.2, d: 1.5, y: 0.015, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 11.5 },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 9.8, 16.0, 0, 'brass', 0.44, 0.64, 0.9),
      rail(-3.7, -6.9, 2.8, Math.PI / 4, 0, 'brass', 0.4, 0.64, 0.92),
      rail(3.7, -6.9, 2.8, -Math.PI / 4, 0, 'brass', 0.4, 0.64, 0.92),
    ],
    bumpers: [],
    movingBumpers: [
      { x: 0, z: 2.6, radius: 0.42, height: 0.62, dx: 3.1, dz: 0, speed: 1.75, phase: 0, restitution: 1.0, kind: 'brass' },
      { x: 0, z: -0.6, radius: 0.42, height: 0.62, dx: 3.1, dz: 0, speed: 1.95, phase: Math.PI / 2, restitution: 1.0, kind: 'vermilion' },
      { x: 0, z: -4.2, radius: 0.4, height: 0.62, dx: 2.8, dz: 0, speed: 2.1, phase: Math.PI, restitution: 1.0, kind: 'ferry', shape: 'block', blockW: 1.4, blockD: 0.48 },
    ],
    rotatingBars: [
      { x: -2.6, z: 1.0, yBase: 0, bladeRadius: 1.22, thickness: 0.24, hubHeight: 0.25, blades: 2, speed: 1.85, phase: 0, style: 'clockwork' },
      { x: 2.6, z: 1.0, yBase: 0, bladeRadius: 1.22, thickness: 0.24, hubHeight: 0.25, blades: 2, speed: -1.85, phase: Math.PI / 2, style: 'clockwork' },
      { x: -2.6, z: -2.5, yBase: 0, bladeRadius: 1.22, thickness: 0.24, hubHeight: 0.25, blades: 2, speed: -1.9, phase: 0.4, style: 'clockwork' },
      { x: 2.6, z: -2.5, yBase: 0, bladeRadius: 1.22, thickness: 0.24, hubHeight: 0.25, blades: 2, speed: 1.9, phase: Math.PI / 3, style: 'clockwork' },
    ],
    props: [
      { kind: 'clockTower', x: -5.6, z: -6.8, y: -0.05, scale: 1.1 },
      { kind: 'clockTower', x: 5.6, z: -6.8, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: -5.5, z: 4.4, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 5.5, z: 4.4, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 49: Grand Odyssey (Par 5) — Ice -> Jump -> Conveyor -> Portal! ──────
  {
    id: 49,
    name: 'Büyük Yolculuk',
    subtitle: 'Tek delikte dört dünya: buz pisti, sıçrayış, konveyör ve mercan portalı.',
    theme: 'harbor',
    par: 5,
    tableW: 12.2,
    tableD: 22.0,
    tee: { x: 0, z: 9.0, y: 0 },
    cup: { x: 0, z: -8.6, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      // Stage 1: Ice runway
      { x: 0, z: 6.9, w: 7.4, d: 5.8, y: 0, kind: 'ice' },
      // Stage 2: Conveyor landing deck
      { x: 0, z: -0.4, w: 7.8, d: 4.2, y: 0, kind: 'turf' },
      { x: 0, z: -0.4, w: 7.6, d: 2.2, y: 0.015, kind: 'conveyor', conveyorDirX: 1, conveyorDirZ: 0, conveyorSpeed: 4.5 },
      // Stage 3: Final harbor green (reached through coral portal!)
      { x: 0, z: -7.2, w: 7.6, d: 5.2, y: 0, kind: 'turf' },
    ],
    ramps: [],
    waterZones: [
      { x: 0, z: 2.85, w: 9.0, d: 2.3, y: -0.22 },
    ],
    walls: [
      ...rectBorderWalls(0, 0, 9.0, 19.6, -0.02, 'oak', 0.4, 0.6, 0.8),
      // Solid seawall between Stage 2 and Stage 3 (portal skips it!)
      rail(0, -3.55, 9.0, 0, 0, 'stone', 0.65, 0.92, 0.8),
      rail(-3.4, -8.8, 2.2, Math.PI / 4, 0, 'cream'),
      rail(3.4, -8.8, 2.2, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: -1.8, z: -6.8, radius: 0.42, height: 0.6, restitution: 0.94, kind: 'brass' },
      { x: 1.8, z: -6.8, radius: 0.42, height: 0.6, restitution: 0.94, kind: 'brass' },
    ],
    movingBumpers: [
      { x: 0, z: -5.4, radius: 0.38, height: 0.58, dx: 2.2, dz: 0, speed: 1.75, phase: 0, restitution: 0.92, kind: 'ferry', shape: 'block', blockW: 1.2, blockD: 0.46 },
    ],
    rotatingBars: [],
    jumpPads: [
      { x: 0, z: 4.9, yBase: 0, w: 2.2, d: 1.25, jumpVy: 7.0, boostDirX: 0, boostDirZ: -1, boostSpeed: 8.2 },
    ],
    portals: [
      {
        id: 'p49',
        color: 'coral',
        a: { x: 2.4, z: -1.6, y: 0 },
        b: { x: -2.4, z: -5.2, y: 0 },
        radius: 0.6,
        oneWay: true,
        exitDirX: 0.68,
        exitDirZ: -0.73,
        exitMinSpeed: 5.5,
      },
    ],
    props: [
      { kind: 'lighthouse', x: 5.3, z: -7.8, y: -0.05, scale: 1.1 },
      { kind: 'lilypad', x: -2.8, z: 2.8, y: -0.2, scale: 1.0 },
      { kind: 'lilypad', x: 2.8, z: 2.8, y: -0.2, scale: 0.88 },
      { kind: 'pine', x: -5.3, z: 7.0, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: -5.2, z: -1.2, y: -0.05, scale: 0.95 },
      { kind: 'crate', x: 5.2, z: 4.6, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 50: Master's Summit (Par 5) — Grand 50th-hole championship finale ───
  {
    id: 50,
    name: 'Usta Zirvesi',
    subtitle: '50. delik büyük finali: rampa, çekim kuyusu, konveyör, yel değirmeni ve altın portal!',
    theme: 'conservatory',
    par: 5,
    tableW: 13.0,
    tableD: 22.8,
    tee: { x: 0, z: 9.4, y: 0 },
    cup: { x: 0, z: -8.9, y: 0.65 },
    aimHintYaw: 0,
    surfaces: [
      // Base entry plaza
      { x: 0, z: 7.6, w: 8.2, d: 5.2, y: 0, kind: 'turf' },
      // Elevated central deck (with gravity well & spring pad)
      { x: 0, z: 0.6, w: 8.8, d: 5.2, y: 0.65, kind: 'turf' },
      // Conveyor belt across mid plaza leading to portal
      { x: 0, z: -0.8, w: 8.6, d: 1.7, y: 0.665, kind: 'conveyor', conveyorDirX: -1, conveyorDirZ: 0, conveyorSpeed: 4.2 },
      // Royal upper sanctuary (reached by bridge/windmill OR gold portal!)
      { x: 0, z: -7.6, w: 8.6, d: 5.6, y: 0.65, kind: 'turf' },
      // Connecting center wood bridge over koi flanking pools
      { x: 0, z: -3.4, w: 4.6, d: 2.8, y: 0.65, kind: 'wood' },
      // Boost launch straight into windmill sails
      { x: 0, z: 1.8, w: 2.1, d: 1.35, y: 0.665, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 11.8 },
    ],
    ramps: [
      { x: 0, z: 4.1, w: 4.8, d: 1.8, yStart: 0, yEnd: 0.65, axis: 'z', kind: 'wood' },
    ],
    waterZones: [
      { x: -3.35, z: -3.4, w: 2.1, d: 2.8, y: 0.28 },
      { x: 3.35, z: -3.4, w: 2.1, d: 2.8, y: 0.28 },
    ],
    walls: [
      // Base plaza
      rail(0, 10.41, 9.04, 0, 0, 'brass'),
      rail(-4.31, 7.6, 5.2, Math.PI / 2, 0, 'brass'),
      rail(4.31, 7.6, 5.2, Math.PI / 2, 0, 'brass'),
      rail(-3.35, 5.0, 1.9, 0, 0, 'cream'),
      rail(3.35, 5.0, 1.9, 0, 0, 'cream'),
      // Ramp rails
      rail(-2.58, 4.1, 1.8, Math.PI / 2, 0.3, 'brass', 0.36, 0.85),
      rail(2.58, 4.1, 1.8, Math.PI / 2, 0.3, 'brass', 0.36, 0.85),
      // Mid deck
      rail(-4.61, 0.6, 5.2, Math.PI / 2, 0.65, 'brass'),
      rail(4.61, 0.6, 5.2, Math.PI / 2, 0.65, 'brass'),
      rail(-3.5, 3.2, 2.2, 0, 0.65, 'cream'),
      rail(3.5, 3.2, 2.2, 0, 0.65, 'cream'),
      rail(-3.5, -2.0, 2.2, 0, 0.65, 'cream'),
      rail(3.5, -2.0, 2.2, 0, 0.65, 'cream'),
      // Bridge side railings
      rail(-2.46, -3.4, 2.8, Math.PI / 2, 0.65, 'oak', 0.26, 0.38),
      rail(2.46, -3.4, 2.8, Math.PI / 2, 0.65, 'oak', 0.26, 0.38),
      // Royal upper sanctuary
      rail(-4.51, -7.6, 5.6, Math.PI / 2, 0.65, 'brass'),
      rail(4.51, -7.6, 5.6, Math.PI / 2, 0.65, 'brass'),
      rail(-3.4, -4.8, 2.2, 0, 0.65, 'cream'),
      rail(3.4, -4.8, 2.2, 0, 0.65, 'cream'),
      rail(0, -10.61, 9.44, 0, 0.65, 'brass'),
      rail(-3.2, -9.5, 3.0, Math.PI / 4, 0.65, 'brass', 0.42, 0.65, 0.9),
      rail(3.2, -9.5, 3.0, -Math.PI / 4, 0.65, 'brass', 0.42, 0.65, 0.9),
    ],
    bumpers: [
      { x: -1.9, z: -7.1, yBase: 0.65, radius: 0.48, height: 0.68, restitution: 1.05, kind: 'brass' },
      { x: 1.9, z: -7.1, yBase: 0.65, radius: 0.48, height: 0.68, restitution: 1.05, kind: 'brass' },
    ],
    movingBumpers: [
      { x: 0, z: -5.8, yBase: 0.65, radius: 0.38, height: 0.62, dx: 2.3, dz: 0, speed: 2.05, phase: 0, restitution: 0.95, kind: 'vermilion' },
    ],
    rotatingBars: [
      { x: 0, z: -3.28, yBase: 0.65, bladeRadius: 1.72, thickness: 0.28, hubHeight: 1.82, blades: 4, speed: -1.55, phase: 0.4, style: 'windmill' },
    ],
    forceFields: [
      { x: 0, z: 7.2, yBase: 0, radius: 2.4, kind: 'attract', strength: 7.5 },
    ],
    portals: [
      {
        id: 'p50',
        color: 'gold',
        a: { x: -3.2, z: -0.8, y: 0.65 },
        b: { x: 3.1, z: -6.8, y: 0.65 },
        radius: 0.56,
        oneWay: true,
        exitDirX: -0.8,
        exitDirZ: -0.6,
        exitMinSpeed: 5.5,
      },
    ],
    props: [
      { kind: 'windmillHouse', x: 0, z: -4.15, y: 0.65, scale: 0.9 },
      { kind: 'clockTower', x: -5.6, z: -9.0, y: -0.05, scale: 1.05 },
      { kind: 'lighthouse', x: 5.6, z: -9.0, y: -0.05, scale: 0.98 },
      { kind: 'cypress', x: -5.5, z: 6.2, y: -0.05, scale: 1.15 },
      { kind: 'cypress', x: 5.5, z: 6.2, y: -0.05, scale: 1.15 },
      { kind: 'lantern', x: -5.5, z: 0.6, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: 5.5, z: 0.6, y: -0.05, scale: 1.0 },
      { kind: 'flowerBed', x: -5.5, z: -3.4, y: -0.05, scale: 0.92 },
      { kind: 'flowerBed', x: 5.5, z: -3.4, y: -0.05, scale: 0.92 },
    ],
  },
];
