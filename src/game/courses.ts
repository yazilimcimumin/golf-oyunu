import type { HoleDef, WallDef, WallKind } from './types';
import { EXTRA_COURSES } from './extraCourses';
import { ADVANCED_COURSES } from './advancedCourses';

function rectBorderWalls(
  cx: number,
  cz: number,
  w: number,
  d: number,
  yBase = 0,
  kind: WallKind = 'oak',
  thickness = 0.42,
  height = 0.58,
  restitution = 0.72,
): WallDef[] {
  const hw = w / 2;
  const hd = d / 2;
  const ht = thickness / 2;
  return [
    // North (-Z)
    { x: cx, z: cz - hd - ht, length: w + thickness * 2, thickness, height, yBase, kind, restitution },
    // South (+Z)
    { x: cx, z: cz + hd + ht, length: w + thickness * 2, thickness, height, yBase, kind, restitution },
    // West (-X)
    { x: cx - hw - ht, z: cz, length: d, thickness, height, angle: Math.PI / 2, yBase, kind, restitution },
    // East (+X)
    { x: cx + hw + ht, z: cz, length: d, thickness, height, angle: Math.PI / 2, yBase, kind, restitution },
  ];
}

function sideRail(
  x: number,
  z: number,
  length: number,
  angle: number,
  yBase = 0,
  kind: WallKind = 'oak',
  thickness = 0.36,
  height = 0.56,
  restitution = 0.72,
): WallDef {
  return { x, z, length, thickness, height, angle, yBase, kind, restitution };
}

export const COURSES: HoleDef[] = [
  // ── HOLE 1: Sunlit Meadow (Par 2) ────────────────────────────────────────────
  {
    id: 1,
    name: 'Güneşli Çayır',
    subtitle: 'Bahçe duvarları ve hareketli pirinç tamponla sakin bir açılış.',
    theme: 'meadow',
    par: 2,
    tableW: 9.2,
    tableD: 15.6,
    tee: { x: 0, z: 5.5, y: 0 },
    cup: { x: 0, z: -5.4, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 6.4, d: 13.4, y: 0, kind: 'turf' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 6.4, 13.4, 0, 'oak'),
      // Angled corner bumpers at far end to funnel ball nicely toward the cup
      sideRail(-2.45, -5.95, 2.2, Math.PI / 4, 0, 'cream'),
      sideRail(2.45, -5.95, 2.2, -Math.PI / 4, 0, 'cream'),
      // Decorative mid-fairway curb stubs for banking
      sideRail(-2.65, 0.2, 1.15, 0, 0, 'stone', 0.55, 0.55, 0.8),
      sideRail(2.65, 0.2, 1.15, 0, 0, 'stone', 0.55, 0.55, 0.8),
    ],
    bumpers: [],
    movingBumpers: [
      { x: 0, z: -1.4, radius: 0.44, height: 0.62, dx: 1.8, dz: 0, speed: 1.35, phase: 0, restitution: 0.92, kind: 'brass' },
    ],
    rotatingBars: [],
    props: [
      { kind: 'cypress', x: -3.95, z: -5.2, y: -0.05, scale: 1.08 },
      { kind: 'cypress', x: 3.95, z: -4.2, y: -0.05, scale: 0.92 },
      { kind: 'pine', x: -4.05, z: 3.6, y: -0.05, scale: 0.95 },
      { kind: 'bush', x: 3.9, z: 4.5, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: -3.85, z: -0.8, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 3.85, z: -0.8, y: -0.05, scale: 0.95 },
      { kind: 'flowerBed', x: -3.9, z: 1.6, y: -0.05, scale: 0.9 },
      { kind: 'flowerBed', x: 3.9, z: 1.9, y: -0.05, scale: 0.85 },
      { kind: 'bench', x: 3.95, z: 6.2, y: -0.05, rotation: -Math.PI / 2, scale: 0.95 },
      { kind: 'arch', x: 0, z: -2.9, y: 0, scale: 1.08 },
    ],
  },

  // ── HOLE 2: Split Willow (Par 3) ─────────────────────────────────────────────
  {
    id: 2,
    name: 'Çift Söğüt',
    subtitle: 'Orta adanın solundan ya da sağından geçip ikiz tamponları atlat.',
    theme: 'willow',
    par: 3,
    tableW: 11.2,
    tableD: 16.2,
    tee: { x: 0, z: 5.9, y: 0 },
    cup: { x: 0, z: -5.7, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 8.6, d: 14.0, y: 0, kind: 'turf' },
      { x: -2.6, z: -2.6, w: 1.8, d: 2.2, y: 0.015, kind: 'sand' },
      { x: 2.6, z: -2.6, w: 1.8, d: 2.2, y: 0.015, kind: 'sand' },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 8.6, 14.0, 0, 'oak'),
      // Diamond central island
      sideRail(0, 0.9, 2.8, 0, 0, 'stone', 0.45, 0.62, 0.78),
      sideRail(0, -0.5, 2.8, 0, 0, 'stone', 0.45, 0.62, 0.78),
      sideRail(-1.18, 0.2, 1.4, Math.PI / 2, 0, 'stone', 0.45, 0.62, 0.78),
      sideRail(1.18, 0.2, 1.4, Math.PI / 2, 0, 'stone', 0.45, 0.62, 0.78),
      // Corner chamfers
      sideRail(-3.35, -6.05, 2.7, Math.PI / 4, 0, 'cream'),
      sideRail(3.35, -6.05, 2.7, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: 0, z: 3.1, radius: 0.5, height: 0.62, restitution: 0.92, kind: 'terracotta' },
    ],
    movingBumpers: [
      { x: -2.75, z: 0.2, radius: 0.4, height: 0.62, dx: 0, dz: 1.9, speed: 1.55, phase: 0, restitution: 0.92, kind: 'brass' },
      { x: 2.75, z: 0.2, radius: 0.4, height: 0.62, dx: 0, dz: 1.9, speed: 1.55, phase: Math.PI, restitution: 0.92, kind: 'brass' },
    ],
    rotatingBars: [],
    props: [
      { kind: 'pine', x: 0, z: 0.2, y: 0, scale: 1.15 },
      { kind: 'rock', x: -0.65, z: 0.35, y: 0, scale: 0.65 },
      { kind: 'rock', x: 0.7, z: -0.1, y: 0, scale: 0.55 },
      { kind: 'cypress', x: -4.95, z: -5.5, y: -0.05, scale: 1.05 },
      { kind: 'cypress', x: 4.95, z: -5.0, y: -0.05, scale: 1.0 },
      { kind: 'mushroom', x: -4.9, z: 2.8, y: -0.05, scale: 1.0 },
      { kind: 'mushroom', x: 4.95, z: 1.8, y: -0.05, scale: 0.9 },
      { kind: 'lantern', x: -4.85, z: -1.8, y: -0.05, scale: 0.9 },
      { kind: 'lantern', x: 4.85, z: -1.8, y: -0.05, scale: 0.9 },
      { kind: 'flowerBed', x: 0, z: 0.62, y: 0, scale: 0.7 },
    ],
  },

  // ── HOLE 3: The Windmill (Par 3) ─────────────────────────────────────────────
  {
    id: 3,
    name: 'Yel Değirmeni',
    subtitle: 'Sedir rampadan tırman ve dönen kanatların arasından üst sahaya geç.',
    theme: 'windmill',
    par: 3,
    tableW: 10.6,
    tableD: 18.2,
    tee: { x: 0, z: 6.9, y: 0 },
    cup: { x: 0, z: -6.1, y: 0.55 },
    aimHintYaw: 0,
    surfaces: [
      // Lower tee deck
      { x: 0, z: 4.5, w: 6.8, d: 6.8, y: 0, kind: 'turf' },
      // Upper windmill green
      { x: 0, z: -4.9, w: 6.8, d: 6.0, y: 0.55, kind: 'turf' },
      // Boost strip at bottom of ramp to help energetic climbs
      { x: 0, z: 2.2, w: 2.4, d: 1.6, y: 0.015, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 10.5 },
    ],
    ramps: [
      // Seamless ramp from z=+1.1 (y=0) to z=-1.9 (y=0.55)
      { x: 0, z: -0.4, w: 4.6, d: 3.0, yStart: 0, yEnd: 0.55, axis: 'z', kind: 'wood' },
    ],
    waterZones: [],
    walls: [
      // Lower border walls
      sideRail(0, 8.11, 7.64, 0, 0, 'oak'),
      sideRail(-3.61, 4.5, 6.8, Math.PI / 2, 0, 'oak'),
      sideRail(3.61, 4.5, 6.8, Math.PI / 2, 0, 'oak'),
      // Wings closing off sides of ramp at lower level
      sideRail(-2.85, 1.1, 1.1, 0, 0, 'cream'),
      sideRail(2.85, 1.1, 1.1, 0, 0, 'cream'),
      // Ramp side walls
      sideRail(-2.48, -0.4, 3.0, Math.PI / 2, 0.25, 'oak', 0.36, 0.85),
      sideRail(2.48, -0.4, 3.0, Math.PI / 2, 0.25, 'oak', 0.36, 0.85),
      // Upper deck border walls
      sideRail(-2.85, -1.9, 1.1, 0, 0.55, 'cream'),
      sideRail(2.85, -1.9, 1.1, 0, 0.55, 'cream'),
      sideRail(-3.61, -4.9, 6.0, Math.PI / 2, 0.55, 'oak'),
      sideRail(3.61, -4.9, 6.0, Math.PI / 2, 0.55, 'oak'),
      sideRail(0, -8.11, 7.64, 0, 0.55, 'oak'),
      // Upper corner chamfers
      sideRail(-2.65, -7.15, 2.2, Math.PI / 4, 0.55, 'cream'),
      sideRail(2.65, -7.15, 2.2, -Math.PI / 4, 0.55, 'cream'),
    ],
    bumpers: [
      { x: -1.95, z: -4.4, yBase: 0.55, radius: 0.38, height: 0.55, kind: 'stone' },
      { x: 1.95, z: -4.4, yBase: 0.55, radius: 0.38, height: 0.55, kind: 'stone' },
    ],
    movingBumpers: [],
    rotatingBars: [
      { x: 0, z: -1.48, yBase: 0.55, bladeRadius: 1.88, thickness: 0.34, hubHeight: 1.98, blades: 4, speed: 1.15, phase: 0.35, style: 'windmill' },
    ],
    props: [
      { kind: 'windmillHouse', x: 0, z: -2.4, y: 0.55, scale: 1.0 },
      { kind: 'cypress', x: -4.3, z: -6.4, y: -0.05, scale: 1.12 },
      { kind: 'cypress', x: 4.3, z: -5.8, y: -0.05, scale: 1.02 },
      { kind: 'pine', x: -4.45, z: 3.8, y: -0.05, scale: 0.95 },
      { kind: 'pine', x: 4.45, z: 4.9, y: -0.05, scale: 0.92 },
      { kind: 'crate', x: -4.3, z: 0.5, y: -0.05, scale: 1.0 },
      { kind: 'flowerBed', x: 4.2, z: 1.2, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: -4.2, z: -2.4, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 4.2, z: -2.4, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 4: Amber Dunes (Par 3) ──────────────────────────────────────────────
  {
    id: 4,
    name: 'Kehribar Kumullar',
    subtitle: 'Kumtaşı köşeden sert sektir ve çöl kum tuzağından uzak dur.',
    theme: 'dunes',
    par: 3,
    tableW: 15.2,
    tableD: 14.6,
    tee: { x: -4.4, z: 4.9, y: 0 },
    cup: { x: 4.6, z: -3.2, y: 0 },
    aimHintYaw: 0.25,
    surfaces: [
      // Vertical entry lane
      { x: -4.4, z: 0.9, w: 4.4, d: 10.6, y: 0, kind: 'turf' },
      // Horizontal dogleg right to the green
      { x: 1.6, z: -3.2, w: 9.2, d: 5.0, y: 0, kind: 'turf' },
      // Corner connector
      { x: -3.0, z: -3.2, w: 4.4, d: 5.0, y: 0, kind: 'turf' },
      // Wide sand bunker guarding the inside turn
      { x: -0.1, z: -2.0, w: 3.2, d: 2.2, y: 0.015, kind: 'sand' },
      // Sandstone speed strip on the back bank lane
      { x: -0.2, z: -4.8, w: 3.6, d: 1.2, y: 0.015, kind: 'boost', boostDirX: 1, boostDirZ: 0, boostStrength: 9.5 },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      // Bottom tee wall
      sideRail(-4.4, 6.41, 4.82, 0, 0, 'stone'),
      // Outer left wall
      sideRail(-6.81, 0.25, 12.1, Math.PI / 2, 0, 'stone'),
      // Far north wall along top leg
      sideRail(-0.3, -5.91, 13.0, 0, 0, 'stone'),
      // Big 45° sandstone banking mirror at northwest corner
      sideRail(-5.45, -4.55, 3.6, Math.PI / 4, 0, 'brick', 0.45, 0.65, 0.88),
      // East cup wall
      sideRail(6.41, -3.2, 5.4, Math.PI / 2, 0, 'stone'),
      // Inner south edge of top leg
      sideRail(2.1, -0.49, 8.6, 0, 0, 'stone'),
      // Inner east edge of vertical leg
      sideRail(-1.99, 2.95, 6.9, Math.PI / 2, 0, 'stone'),
      // Cup corners
      sideRail(5.65, -5.15, 2.0, -Math.PI / 4, 0, 'brick'),
      sideRail(5.65, -1.25, 2.0, Math.PI / 4, 0, 'brick'),
    ],
    bumpers: [
      { x: -4.4, z: -1.4, radius: 0.46, height: 0.65, restitution: 0.88, kind: 'terracotta' },
    ],
    movingBumpers: [
      { x: 2.0, z: -3.6, radius: 0.44, height: 0.62, dx: 0, dz: 1.5, speed: 1.6, phase: 0.5, restitution: 0.92, kind: 'beetle' },
    ],
    rotatingBars: [],
    props: [
      { kind: 'cactus', x: 0.6, z: 2.4, y: -0.05, scale: 1.1 },
      { kind: 'cactus', x: 3.4, z: 1.6, y: -0.05, scale: 0.85 },
      { kind: 'rock', x: 1.5, z: 3.8, y: -0.05, scale: 1.25 },
      { kind: 'rock', x: 4.9, z: 2.8, y: -0.05, scale: 0.9 },
      { kind: 'rock', x: 2.4, z: 0.9, y: -0.05, scale: 0.7 },
      { kind: 'bush', x: -0.2, z: 4.6, y: -0.05, scale: 0.85 },
      { kind: 'lantern', x: -6.9, z: -0.4, y: -0.05, scale: 0.9 },
      { kind: 'lantern', x: 6.1, z: -5.9, y: -0.05, scale: 0.9 },
    ],
  },

  // ── HOLE 5: Twin Bridges (Par 4) ─────────────────────────────────────────────
  {
    id: 5,
    name: 'İkiz Köprüler',
    subtitle: 'Suya düşmeden koi havuzu üzerindeki dar ahşap köprüleri aş.',
    theme: 'bridges',
    par: 4,
    tableW: 11.4,
    tableD: 18.8,
    tee: { x: 0, z: 7.3, y: 0 },
    cup: { x: 0, z: -6.8, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      // South tee island
      { x: 0, z: 6.2, w: 7.4, d: 4.4, y: 0, kind: 'turf' },
      // Left bridge
      { x: -2.25, z: 1.6, w: 1.9, d: 4.8, y: 0.14, kind: 'wood' },
      // Right bridge
      { x: 2.25, z: 1.6, w: 1.9, d: 4.8, y: 0.14, kind: 'wood' },
      // Central timber deck island
      { x: 0, z: -1.6, w: 7.4, d: 3.4, y: 0.14, kind: 'turf' },
      // Far cup island
      { x: 0, z: -6.2, w: 6.6, d: 4.6, y: 0, kind: 'turf' },
    ],
    ramps: [
      // Up ramps from south island to left/right bridges
      { x: -2.25, z: 4.35, w: 1.9, d: 0.7, yStart: 0, yEnd: 0.14, axis: 'z', kind: 'wood' },
      { x: 2.25, z: 4.35, w: 1.9, d: 0.7, yStart: 0, yEnd: 0.14, axis: 'z', kind: 'wood' },
      // Down ramp from central island to cup island
      { x: 0, z: -3.6, w: 3.8, d: 0.8, yStart: 0.14, yEnd: 0, axis: 'z', kind: 'wood' },
    ],
    waterZones: [
      { x: 0, z: 1.6, w: 7.4, d: 4.8, y: -0.22 },
      { x: 0, z: -3.6, w: 7.4, d: 1.0, y: -0.22 },
    ],
    walls: [
      // Outer rim enclosing table perimeter (pond edges inside remain open risk!)
      ...rectBorderWalls(0, 0, 7.6, 17.0, -0.02, 'oak', 0.38, 0.56, 0.7),
      // Bridge side low curbs
      sideRail(-3.3, 1.6, 4.8, Math.PI / 2, 0.14, 'cream', 0.2, 0.22),
      sideRail(3.3, 1.6, 4.8, Math.PI / 2, 0.14, 'cream', 0.2, 0.22),
      // Chamfers around cup
      sideRail(-2.6, -7.65, 2.2, Math.PI / 4, 0, 'cream'),
      sideRail(2.6, -7.65, 2.2, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: 0, z: -1.6, yBase: 0.14, radius: 0.48, height: 0.58, kind: 'stone' },
    ],
    movingBumpers: [
      { x: 0, z: -5.2, yBase: 0, radius: 0.38, height: 0.56, dx: 2.0, dz: 0, speed: 1.75, phase: 0, restitution: 0.9, kind: 'vermilion' },
    ],
    rotatingBars: [],
    props: [
      { kind: 'lilypad', x: 0, z: 2.4, y: -0.2, scale: 1.1 },
      { kind: 'lilypad', x: -0.4, z: 0.9, y: -0.2, scale: 0.85 },
      { kind: 'lilypad', x: 0.55, z: 1.5, y: -0.2, scale: 0.75 },
      { kind: 'lantern', x: -4.4, z: 4.1, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 4.4, z: -3.2, y: -0.05, scale: 0.95 },
      { kind: 'cypress', x: -4.6, z: -6.5, y: -0.05, scale: 1.05 },
      { kind: 'pine', x: 4.7, z: 5.5, y: -0.05, scale: 1.0 },
      { kind: 'pagodaRoof', x: 0, z: -1.6, y: 0.14, scale: 0.82 },
      { kind: 'bush', x: 4.5, z: -6.2, y: -0.05, scale: 0.9 },
    ],
  },

  // ── HOLE 6: Clockwork Keep (Par 3) ───────────────────────────────────────────
  {
    id: 6,
    name: 'Saatli Kale',
    subtitle: 'Pirinç langırt tamponları ve dönen çark kolları deliği koruyor.',
    theme: 'clockwork',
    par: 3,
    tableW: 11.4,
    tableD: 16.4,
    tee: { x: 0, z: 6.1, y: 0 },
    cup: { x: 0, z: -5.8, y: 0 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 0, w: 8.8, d: 14.2, y: 0, kind: 'turf' },
      { x: 0, z: 2.8, w: 2.0, d: 1.5, y: 0.015, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 10.5 },
    ],
    ramps: [],
    waterZones: [],
    walls: [
      ...rectBorderWalls(0, 0, 8.8, 14.2, 0, 'brass', 0.44, 0.62, 0.82),
      sideRail(-3.2, -5.9, 3.0, Math.PI / 4, 0, 'brass', 0.4, 0.62, 0.85),
      sideRail(3.2, -5.9, 3.0, -Math.PI / 4, 0, 'brass', 0.4, 0.62, 0.85),
      sideRail(-3.55, 5.95, 2.5, -Math.PI / 4, 0, 'brass', 0.4, 0.62, 0.85),
      sideRail(3.55, 5.95, 2.5, Math.PI / 4, 0, 'brass', 0.4, 0.62, 0.85),
    ],
    bumpers: [
      { x: -2.2, z: 1.2, radius: 0.56, height: 0.68, restitution: 1.05, kind: 'brass' },
      { x: 2.2, z: 1.2, radius: 0.56, height: 0.68, restitution: 1.05, kind: 'brass' },
      { x: 0, z: -3.2, radius: 0.58, height: 0.68, restitution: 1.05, kind: 'terracotta' },
    ],
    movingBumpers: [
      { x: 0, z: -0.7, radius: 0.42, height: 0.62, dx: 2.8, dz: 0, speed: 1.85, phase: 0, restitution: 1.0, kind: 'ferry', shape: 'block', blockW: 1.2, blockD: 0.46 },
    ],
    rotatingBars: [
      { x: -2.45, z: -3.15, yBase: 0, bladeRadius: 1.18, thickness: 0.24, hubHeight: 0.25, blades: 2, speed: 1.8, phase: 0, style: 'clockwork' },
      { x: 2.45, z: -3.15, yBase: 0, bladeRadius: 1.18, thickness: 0.24, hubHeight: 0.25, blades: 2, speed: -1.8, phase: Math.PI / 2, style: 'clockwork' },
    ],
    props: [
      { kind: 'clockTower', x: -5.1, z: -6.1, y: -0.05, scale: 1.05 },
      { kind: 'lantern', x: 5.0, z: -5.5, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: -5.0, z: 4.5, y: -0.05, scale: 1.0 },
      { kind: 'crate', x: 5.0, z: 3.6, y: -0.05, scale: 1.0 },
      { kind: 'hedgeBall', x: 5.0, z: -1.0, y: -0.05, scale: 0.9 },
      { kind: 'hedgeBall', x: -5.0, z: -1.0, y: -0.05, scale: 0.9 },
    ],
  },

  // ── HOLE 7: Terrace Steps (Par 4) ────────────────────────────────────────────
  {
    id: 7,
    name: 'Teras Basamakları',
    subtitle: 'Kayan çit kapılarını zamanlayarak iki bahçe terasına tırman.',
    theme: 'terrace',
    par: 4,
    tableW: 10.6,
    tableD: 20.0,
    tee: { x: 0, z: 8.1, y: 0 },
    cup: { x: 0, z: -7.5, y: 0.9 },
    aimHintYaw: 0,
    surfaces: [
      // Tier 1 (base)
      { x: 0, z: 6.6, w: 6.8, d: 5.2, y: 0, kind: 'turf' },
      // Tier 2 (middle terrace)
      { x: 0, z: 0.0, w: 6.8, d: 4.4, y: 0.45, kind: 'turf' },
      // Tier 3 (upper sanctuary)
      { x: 0, z: -6.6, w: 6.8, d: 5.2, y: 0.9, kind: 'turf' },
      // Sand edges on Tier 2
      { x: -2.5, z: 0.0, w: 1.4, d: 2.2, y: 0.465, kind: 'sand' },
      { x: 2.5, z: 0.0, w: 1.4, d: 2.2, y: 0.465, kind: 'sand' },
    ],
    ramps: [
      // Ramp Tier 1 -> Tier 2 (z=4.0 to z=2.2)
      { x: 0, z: 3.1, w: 4.2, d: 1.8, yStart: 0, yEnd: 0.45, axis: 'z', kind: 'stone' },
      // Ramp Tier 2 -> Tier 3 (z=-2.2 to z=-4.0)
      { x: 0, z: -3.1, w: 4.2, d: 1.8, yStart: 0.45, yEnd: 0.9, axis: 'z', kind: 'stone' },
    ],
    waterZones: [],
    walls: [
      // Tier 1 walls
      sideRail(0, 9.41, 7.64, 0, 0, 'hedge'),
      sideRail(-3.61, 6.6, 5.2, Math.PI / 2, 0, 'hedge'),
      sideRail(3.61, 6.6, 5.2, Math.PI / 2, 0, 'hedge'),
      sideRail(-2.85, 4.0, 1.3, 0, 0, 'stone'),
      sideRail(2.85, 4.0, 1.3, 0, 0, 'stone'),
      // Ramp 1 walls
      sideRail(-2.28, 3.1, 1.8, Math.PI / 2, 0.2, 'stone', 0.34, 0.78),
      sideRail(2.28, 3.1, 1.8, Math.PI / 2, 0.2, 'stone', 0.34, 0.78),
      // Tier 2 walls
      sideRail(-3.61, 0.0, 4.4, Math.PI / 2, 0.45, 'hedge'),
      sideRail(3.61, 0.0, 4.4, Math.PI / 2, 0.45, 'hedge'),
      sideRail(-2.85, 2.2, 1.3, 0, 0.45, 'stone'),
      sideRail(2.85, 2.2, 1.3, 0, 0.45, 'stone'),
      sideRail(-2.85, -2.2, 1.3, 0, 0.45, 'stone'),
      sideRail(2.85, -2.2, 1.3, 0, 0.45, 'stone'),
      // Ramp 2 walls
      sideRail(-2.28, -3.1, 1.8, Math.PI / 2, 0.65, 'stone', 0.34, 0.78),
      sideRail(2.28, -3.1, 1.8, Math.PI / 2, 0.65, 'stone', 0.34, 0.78),
      // Tier 3 walls
      sideRail(-3.61, -6.6, 5.2, Math.PI / 2, 0.9, 'hedge'),
      sideRail(3.61, -6.6, 5.2, Math.PI / 2, 0.9, 'hedge'),
      sideRail(-2.85, -4.0, 1.3, 0, 0.9, 'stone'),
      sideRail(2.85, -4.0, 1.3, 0, 0.9, 'stone'),
      sideRail(0, -9.41, 7.64, 0, 0.9, 'hedge'),
      sideRail(-2.6, -8.4, 2.2, Math.PI / 4, 0.9, 'cream'),
      sideRail(2.6, -8.4, 2.2, -Math.PI / 4, 0.9, 'cream'),
    ],
    bumpers: [
      { x: 0, z: 0.0, yBase: 0.45, radius: 0.48, height: 0.6, kind: 'stone' },
    ],
    movingBumpers: [
      { x: 0, z: -5.4, yBase: 0.9, radius: 0.44, height: 0.68, dx: 2.1, dz: 0, speed: 1.45, phase: 0, restitution: 0.88, kind: 'topiary', shape: 'block', blockW: 1.4, blockD: 0.5 },
      { x: 0, z: 5.2, yBase: 0, radius: 0.38, height: 0.58, dx: 2.0, dz: 0, speed: 1.25, phase: Math.PI, restitution: 0.88, kind: 'topiary' },
    ],
    rotatingBars: [],
    props: [
      { kind: 'hedgeBall', x: -4.4, z: 8.2, y: -0.05, scale: 1.0 },
      { kind: 'hedgeBall', x: 4.4, z: 8.2, y: -0.05, scale: 1.0 },
      { kind: 'cypress', x: -4.45, z: -6.8, y: -0.05, scale: 1.15 },
      { kind: 'cypress', x: 4.45, z: -6.8, y: -0.05, scale: 1.15 },
      { kind: 'lantern', x: -4.3, z: 0.0, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 4.3, z: 0.0, y: -0.05, scale: 0.95 },
      { kind: 'flowerBed', x: -4.35, z: 3.1, y: -0.05, scale: 0.9 },
      { kind: 'flowerBed', x: 4.35, z: -3.1, y: -0.05, scale: 0.9 },
      { kind: 'bench', x: 4.5, z: 4.8, y: -0.05, rotation: -Math.PI / 2, scale: 0.9 },
    ],
  },

  // ── HOLE 8: Lantern Bay (Par 4) ──────────────────────────────────────────────
  {
    id: 8,
    name: 'Fener Koyu',
    subtitle: 'İskele hız bandını kullan ve deniz feneri koyunun etrafından sektir.',
    theme: 'harbor',
    par: 4,
    tableW: 15.6,
    tableD: 15.4,
    tee: { x: 4.5, z: 5.2, y: 0 },
    cup: { x: -4.5, z: -4.4, y: 0 },
    aimHintYaw: -0.35,
    surfaces: [
      // Right boardwalk start
      { x: 4.5, z: 1.4, w: 4.4, d: 10.8, y: 0, kind: 'wood' },
      // Boost strip heading north
      { x: 4.5, z: 0.5, w: 2.0, d: 2.4, y: 0.015, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 11.5 },
      // Top crossing bay bridge
      { x: 0, z: -3.9, w: 13.4, d: 4.4, y: 0, kind: 'turf' },
      // Extra cup alcove west
      { x: -4.5, z: -1.1, w: 4.4, d: 1.8, y: 0, kind: 'turf' },
    ],
    ramps: [],
    waterZones: [
      // Bay water tucked in the L-inside corner
      { x: -1.4, z: 2.2, w: 6.4, d: 6.8, y: -0.22 },
    ],
    walls: [
      // Bottom tee wall
      sideRail(4.5, 7.01, 4.82, 0, 0, 'oak'),
      // East outer wall
      sideRail(6.91, 0.4, 13.0, Math.PI / 2, 0, 'oak'),
      // North outer wall
      sideRail(0, -6.31, 14.2, 0, 0, 'oak'),
      // Northeast corner bank
      sideRail(5.85, -5.25, 3.2, -Math.PI / 4, 0, 'cream', 0.42, 0.6, 0.88),
      // West outer wall
      sideRail(-6.91, -3.15, 6.2, Math.PI / 2, 0, 'oak'),
      // South wall of cup bay
      sideRail(-4.5, 0.01, 4.82, 0, 0, 'oak'),
      // Harbor safety curb along the bay water
      sideRail(2.1, 2.75, 8.2, Math.PI / 2, 0, 'cream', 0.36, 0.56),
      sideRail(-0.05, -1.49, 4.6, 0, 0, 'cream', 0.36, 0.56),
      // West cup chamfers
      sideRail(-6.0, -5.4, 2.0, Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: -1.6, z: -4.4, radius: 0.46, height: 0.6, restitution: 0.9, kind: 'terracotta' },
    ],
    movingBumpers: [
      { x: 1.4, z: -3.9, radius: 0.44, height: 0.6, dx: 0, dz: 1.45, speed: 1.65, phase: 0, restitution: 0.95, kind: 'ferry', shape: 'block', blockW: 0.65, blockD: 1.35 },
    ],
    rotatingBars: [
      { x: -4.4, z: -2.4, yBase: 0, bladeRadius: 1.55, thickness: 0.24, hubHeight: 0.28, blades: 2, speed: 1.35, phase: 0.2, style: 'gate' },
    ],
    props: [
      { kind: 'lighthouse', x: -3.6, z: 3.1, y: -0.05, scale: 1.15 },
      { kind: 'lilypad', x: -0.2, z: 2.0, y: -0.2, scale: 1.0 },
      { kind: 'lilypad', x: 0.7, z: 3.6, y: -0.2, scale: 0.85 },
      { kind: 'crate', x: 7.2, z: 5.0, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: 7.1, z: -1.2, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: -6.9, z: -5.9, y: -0.05, scale: 0.95 },
      { kind: 'pine', x: -6.9, z: 4.5, y: -0.05, scale: 0.95 },
    ],
  },

  // ── HOLE 9: Grand Conservatory (Par 5) ───────────────────────────────────────
  {
    id: 9,
    name: 'Büyük Sera',
    subtitle: 'Rampa, yel değirmeni, hız şeridi ve tamponların buluştuğu şampiyona etabı.',
    theme: 'conservatory',
    par: 5,
    tableW: 12.2,
    tableD: 21.8,
    tee: { x: 0, z: 9.0, y: 0 },
    cup: { x: 0, z: -8.3, y: 0.65 },
    aimHintYaw: 0,
    surfaces: [
      // Entry promenade
      { x: 0, z: 7.4, w: 7.6, d: 5.2, y: 0, kind: 'turf' },
      // Mid elevated deck with split sand pockets
      { x: 0, z: 0.2, w: 8.6, d: 5.4, y: 0.65, kind: 'turf' },
      { x: -3.2, z: 0.2, w: 1.6, d: 2.6, y: 0.665, kind: 'sand' },
      { x: 3.2, z: 0.2, w: 1.6, d: 2.6, y: 0.665, kind: 'sand' },
      // Boost launch pad into upper finale
      { x: 0, z: -2.0, w: 2.2, d: 1.4, y: 0.665, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 11.0 },
      // Grand finale sanctuary
      { x: 0, z: -7.1, w: 8.0, d: 5.6, y: 0.65, kind: 'turf' },
      // Connecting center bridge over flanking water pools
      { x: 0, z: -3.4, w: 4.8, d: 2.0, y: 0.65, kind: 'wood' },
    ],
    ramps: [
      // Sweeping entry ramp 0 -> 0.65 (z=4.8 to z=2.9)
      { x: 0, z: 3.85, w: 4.8, d: 1.9, yStart: 0, yEnd: 0.65, axis: 'z', kind: 'wood' },
    ],
    waterZones: [
      { x: -3.2, z: -3.4, w: 2.2, d: 2.0, y: 0.28 },
      { x: 3.2, z: -3.4, w: 2.2, d: 2.0, y: 0.28 },
    ],
    walls: [
      // Tee promenade walls
      sideRail(0, 10.21, 8.44, 0, 0, 'brass'),
      sideRail(-4.01, 7.4, 5.2, Math.PI / 2, 0, 'brass'),
      sideRail(4.01, 7.4, 5.2, Math.PI / 2, 0, 'brass'),
      sideRail(-3.2, 4.8, 1.7, 0, 0, 'cream'),
      sideRail(3.2, 4.8, 1.7, 0, 0, 'cream'),
      // Entry ramp side walls
      sideRail(-2.58, 3.85, 1.9, Math.PI / 2, 0.3, 'brass', 0.36, 0.85),
      sideRail(2.58, 3.85, 1.9, Math.PI / 2, 0.3, 'brass', 0.36, 0.85),
      // Mid deck walls
      sideRail(-4.51, 0.2, 5.4, Math.PI / 2, 0.65, 'brass'),
      sideRail(4.51, 0.2, 5.4, Math.PI / 2, 0.65, 'brass'),
      sideRail(-3.45, 2.9, 2.1, 0, 0.65, 'cream'),
      sideRail(3.45, 2.9, 2.1, 0, 0.65, 'cream'),
      sideRail(-3.45, -2.5, 2.1, 0, 0.65, 'cream'),
      sideRail(3.45, -2.5, 2.1, 0, 0.65, 'cream'),
      // Bridge side railings
      sideRail(-2.56, -3.4, 2.0, Math.PI / 2, 0.65, 'oak', 0.26, 0.38),
      sideRail(2.56, -3.4, 2.0, Math.PI / 2, 0.65, 'oak', 0.26, 0.38),
      // Finale sanctuary walls
      sideRail(-4.21, -7.1, 5.6, Math.PI / 2, 0.65, 'brass'),
      sideRail(4.21, -7.1, 5.6, Math.PI / 2, 0.65, 'brass'),
      sideRail(-3.2, -4.3, 2.0, 0, 0.65, 'cream'),
      sideRail(3.2, -4.3, 2.0, 0, 0.65, 'cream'),
      sideRail(0, -10.11, 8.84, 0, 0.65, 'brass'),
      // Royal bank chamfers
      sideRail(-3.05, -9.0, 2.8, Math.PI / 4, 0.65, 'brass', 0.4, 0.65, 0.85),
      sideRail(3.05, -9.0, 2.8, -Math.PI / 4, 0.65, 'brass', 0.4, 0.65, 0.85),
    ],
    bumpers: [
      { x: -1.85, z: -6.8, yBase: 0.65, radius: 0.48, height: 0.68, restitution: 0.98, kind: 'brass' },
      { x: 1.85, z: -6.8, yBase: 0.65, radius: 0.48, height: 0.68, restitution: 0.98, kind: 'brass' },
    ],
    movingBumpers: [
      { x: 0, z: 0.85, yBase: 0.65, radius: 0.42, height: 0.62, dx: 2.3, dz: 0, speed: 1.75, phase: 0, restitution: 0.95, kind: 'brass' },
      { x: 0, z: -5.5, yBase: 0.65, radius: 0.38, height: 0.62, dx: 2.2, dz: 0, speed: 2.0, phase: Math.PI / 2, restitution: 0.95, kind: 'vermilion' },
    ],
    rotatingBars: [
      { x: 0, z: -3.28, yBase: 0.65, bladeRadius: 1.72, thickness: 0.28, hubHeight: 1.82, blades: 4, speed: 1.25, phase: 0.4, style: 'windmill' },
    ],
    props: [
      { kind: 'windmillHouse', x: 0, z: -4.15, y: 0.65, scale: 0.9 },
      { kind: 'clockTower', x: -5.2, z: -8.6, y: -0.05, scale: 0.95 },
      { kind: 'lighthouse', x: 5.2, z: -8.6, y: -0.05, scale: 0.88 },
      { kind: 'cypress', x: -5.1, z: 5.8, y: -0.05, scale: 1.1 },
      { kind: 'cypress', x: 5.1, z: 5.8, y: -0.05, scale: 1.1 },
      { kind: 'lantern', x: -5.0, z: 0.2, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: 5.0, z: 0.2, y: -0.05, scale: 1.0 },
      { kind: 'flowerBed', x: -5.1, z: -3.2, y: -0.05, scale: 0.9 },
      { kind: 'flowerBed', x: 5.1, z: -3.2, y: -0.05, scale: 0.9 },
    ],
  },
  ...EXTRA_COURSES,
  ...ADVANCED_COURSES,
];
