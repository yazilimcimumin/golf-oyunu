import type { CourseTheme, HoleDef, PropDef, WallDef, WallKind } from './types';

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
    { x: cx + hw + ht, z: cz, length: d, thickness, height, angle: Math.PI / 2, yBase, kind, restitution },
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
  restitution = 0.75,
): WallDef {
  return { x, z, length, thickness, height, angle, yBase, kind, restitution };
}

function themeProps(theme: CourseTheme, halfW: number, halfD: number): PropDef[] {
  const px = halfW + 0.75;
  switch (theme) {
    case 'dunes':
      return [
        { kind: 'cactus', x: -px, z: -halfD * 0.65, y: -0.05, scale: 1.0 },
        { kind: 'cactus', x: px, z: halfD * 0.45, y: -0.05, scale: 0.9 },
        { kind: 'rock', x: px, z: -halfD * 0.55, y: -0.05, scale: 0.95 },
        { kind: 'lantern', x: -px, z: halfD * 0.3, y: -0.05, scale: 0.88 },
      ];
    case 'clockwork':
      return [
        { kind: 'clockTower', x: -px - 0.1, z: -halfD * 0.72, y: -0.05, scale: 0.95 },
        { kind: 'lantern', x: px, z: -halfD * 0.6, y: -0.05, scale: 0.9 },
        { kind: 'hedgeBall', x: px, z: halfD * 0.35, y: -0.05, scale: 0.88 },
        { kind: 'crate', x: -px, z: halfD * 0.45, y: -0.05, scale: 0.95 },
      ];
    case 'harbor':
      return [
        { kind: 'lighthouse', x: px + 0.1, z: -halfD * 0.68, y: -0.05, scale: 0.95 },
        { kind: 'crate', x: -px, z: halfD * 0.55, y: -0.05, scale: 0.95 },
        { kind: 'lantern', x: -px, z: -halfD * 0.55, y: -0.05, scale: 0.92 },
        { kind: 'pine', x: px, z: halfD * 0.45, y: -0.05, scale: 0.88 },
      ];
    default:
      return [
        { kind: 'cypress', x: -px, z: -halfD * 0.68, y: -0.05, scale: 1.05 },
        { kind: 'cypress', x: px, z: -halfD * 0.55, y: -0.05, scale: 0.96 },
        { kind: 'pine', x: -px, z: halfD * 0.42, y: -0.05, scale: 0.92 },
        { kind: 'lantern', x: px, z: 0, y: -0.05, scale: 0.92 },
        { kind: 'flowerBed', x: px, z: halfD * 0.48, y: -0.05, scale: 0.85 },
      ];
  }
}

interface CorridorCfg {
  id: number;
  name: string;
  subtitle: string;
  theme: CourseTheme;
  par: number;
  width: number;
  length: number;
  wallKind: WallKind;
  bumpersCount: number;
  hasBoost: boolean;
  hasSand: boolean;
  sweeperCount: number;
  sweeperSpeed: number;
  hasGate?: boolean;
}

function makeCorridorHole(cfg: CorridorCfg): HoleDef {
  const hw = cfg.width / 2;
  const hd = cfg.length / 2;
  const walls: WallDef[] = [
    ...rectBorderWalls(0, 0, cfg.width, cfg.length, 0, cfg.wallKind),
    rail(-hw + 0.85, -hd + 0.85, 2.3, Math.PI / 4, 0, 'cream'),
    rail(hw - 0.85, -hd + 0.85, 2.3, -Math.PI / 4, 0, 'cream'),
    rail(-hw + 0.65, 0.4, 1.3, 0, 0, 'stone', 0.5, 0.55, 0.84),
    rail(hw - 0.65, 0.4, 1.3, 0, 0, 'stone', 0.5, 0.55, 0.84),
  ];

  const surfaces: HoleDef['surfaces'] = [
    { x: 0, z: 0, w: cfg.width, d: cfg.length, y: 0, kind: 'turf' },
  ];
  if (cfg.hasBoost) {
    surfaces.push({
      x: 0,
      z: hd * 0.34,
      w: Math.min(2.2, cfg.width * 0.32),
      d: 1.7,
      y: 0.015,
      kind: 'boost',
      boostDirX: 0,
      boostDirZ: -1,
      boostStrength: 10.8,
    });
  }
  if (cfg.hasSand) {
    surfaces.push(
      { x: -hw + 1.1, z: -hd * 0.25, w: 1.6, d: 2.2, y: 0.015, kind: 'sand' },
      { x: hw - 1.1, z: -hd * 0.25, w: 1.6, d: 2.2, y: 0.015, kind: 'sand' },
    );
  }

  const bumpers: HoleDef['bumpers'] = [];
  if (cfg.bumpersCount >= 2) {
    bumpers.push(
      { x: -hw * 0.48, z: hd * 0.08, radius: 0.44, height: 0.6, restitution: 0.96, kind: cfg.theme === 'clockwork' ? 'brass' : 'terracotta' },
      { x: hw * 0.48, z: hd * 0.08, radius: 0.44, height: 0.6, restitution: 0.96, kind: cfg.theme === 'clockwork' ? 'brass' : 'terracotta' },
    );
  }
  if (cfg.bumpersCount >= 3) {
    bumpers.push({ x: 0, z: -hd * 0.42, radius: 0.46, height: 0.62, restitution: 1.0, kind: 'stone' });
  }

  const movingBumpers: HoleDef['movingBumpers'] = [];
  const travelX = Math.max(1.2, hw - 1.25);
  for (let i = 0; i < cfg.sweeperCount; i++) {
    const zFrac = cfg.sweeperCount === 1 ? -0.18 : cfg.sweeperCount === 2 ? (i === 0 ? 0.22 : -0.35) : (0.28 - i * 0.34);
    movingBumpers.push({
      x: 0,
      z: hd * zFrac,
      radius: 0.4,
      height: 0.62,
      dx: travelX,
      dz: 0,
      speed: cfg.sweeperSpeed + i * 0.22,
      phase: i * 1.4,
      restitution: 0.95,
      kind: i % 2 === 0 ? 'brass' : 'vermilion',
    });
  }

  const rotatingBars: HoleDef['rotatingBars'] = cfg.hasGate
    ? [
        { x: -hw * 0.56, z: -hd * 0.42, yBase: 0, bladeRadius: 1.15, thickness: 0.22, hubHeight: 0.25, blades: 2, speed: 1.7, phase: 0, style: 'clockwork' },
        { x: hw * 0.56, z: -hd * 0.42, yBase: 0, bladeRadius: 1.15, thickness: 0.22, hubHeight: 0.25, blades: 2, speed: -1.7, phase: Math.PI / 2, style: 'clockwork' },
      ]
    : [];

  return {
    id: cfg.id,
    name: cfg.name,
    subtitle: cfg.subtitle,
    theme: cfg.theme,
    par: cfg.par,
    tableW: cfg.width + 2.8,
    tableD: cfg.length + 2.4,
    tee: { x: 0, z: hd - 1.35, y: 0 },
    cup: { x: 0, z: -hd + 1.45, y: 0 },
    aimHintYaw: 0,
    surfaces,
    ramps: [],
    waterZones: [],
    walls,
    bumpers,
    movingBumpers,
    rotatingBars,
    props: themeProps(cfg.theme, hw, hd),
  };
}

interface DoglegCfg {
  id: number;
  name: string;
  subtitle: string;
  theme: CourseTheme;
  par: number;
  direction: 'left' | 'right';
  surfaceKind: 'turf' | 'wood';
  speed: number;
  hasFerry: boolean;
}

function makeDoglegHole(cfg: DoglegCfg): HoleDef {
  const dir = cfg.direction === 'right' ? 1 : -1;
  const wallKind: WallKind = cfg.theme === 'dunes' ? 'stone' : 'oak';
  const accentKind: WallKind = cfg.theme === 'dunes' ? 'brick' : 'cream';

  return {
    id: cfg.id,
    name: cfg.name,
    subtitle: cfg.subtitle,
    theme: cfg.theme,
    par: cfg.par,
    tableW: 15.6,
    tableD: 15.0,
    tee: { x: -4.4 * dir, z: 5.0, y: 0 },
    cup: { x: 4.5 * dir, z: -3.4, y: 0 },
    aimHintYaw: 0.28 * dir,
    surfaces: [
      { x: -4.4 * dir, z: 1.0, w: 4.4, d: 10.6, y: 0, kind: cfg.surfaceKind },
      { x: 1.5 * dir, z: -3.4, w: 9.2, d: 4.8, y: 0, kind: 'turf' },
      { x: -3.0 * dir, z: -3.4, w: 4.4, d: 4.8, y: 0, kind: 'turf' },
      { x: -0.1 * dir, z: -2.2, w: 2.8, d: 2.0, y: 0.015, kind: 'sand' },
      { x: -0.3 * dir, z: -4.8, w: 3.4, d: 1.15, y: 0.015, kind: 'boost', boostDirX: dir, boostDirZ: 0, boostStrength: 10.5 },
    ],
    ramps: [],
    waterZones: cfg.theme === 'harbor'
      ? [{ x: 1.6 * dir, z: 2.1, w: 5.8, d: 6.4, y: -0.22 }]
      : [],
    walls: [
      rail(-4.4 * dir, 6.51, 4.82, 0, 0, wallKind),
      rail(-6.81 * dir, 0.3, 12.2, Math.PI / 2, 0, wallKind),
      rail(0, -6.01, 13.4, 0, 0, wallKind),
      rail(-5.45 * dir, -4.65, 3.6, (Math.PI / 4) * dir, 0, accentKind, 0.44, 0.65, 0.9),
      rail(6.41 * dir, -3.4, 5.2, Math.PI / 2, 0, wallKind),
      rail(2.0 * dir, -0.79, 8.8, 0, 0, wallKind),
      rail(-1.99 * dir, 2.9, 7.1, Math.PI / 2, 0, wallKind),
      rail(5.65 * dir, -5.25, 2.0, (-Math.PI / 4) * dir, 0, accentKind),
      rail(5.65 * dir, -1.55, 2.0, (Math.PI / 4) * dir, 0, accentKind),
    ],
    bumpers: [
      { x: -4.4 * dir, z: -1.4, radius: 0.46, height: 0.62, restitution: 0.92, kind: 'terracotta' },
    ],
    movingBumpers: [
      {
        x: 1.9 * dir,
        z: -3.5,
        radius: 0.42,
        height: 0.62,
        dx: 0,
        dz: 1.45,
        speed: cfg.speed,
        phase: 0.4,
        restitution: 0.95,
        kind: cfg.hasFerry ? 'ferry' : 'beetle',
        shape: cfg.hasFerry ? 'block' : 'cylinder',
        blockW: 0.66,
        blockD: 1.35,
      },
    ],
    rotatingBars: [],
    props: cfg.theme === 'harbor'
      ? [
          { kind: 'lighthouse', x: 3.4 * dir, z: 3.0, y: -0.05, scale: 1.1 },
          { kind: 'lilypad', x: 0.6 * dir, z: 2.0, y: -0.2, scale: 0.95 },
          { kind: 'lantern', x: -6.9 * dir, z: -1.2, y: -0.05, scale: 0.92 },
          { kind: 'crate', x: 6.4 * dir, z: -5.8, y: -0.05, scale: 0.95 },
        ]
      : [
          { kind: 'cactus', x: 0.8 * dir, z: 2.4, y: -0.05, scale: 1.05 },
          { kind: 'cactus', x: 3.5 * dir, z: 1.8, y: -0.05, scale: 0.86 },
          { kind: 'rock', x: 2.0 * dir, z: 3.8, y: -0.05, scale: 1.15 },
          { kind: 'lantern', x: -6.9 * dir, z: -0.5, y: -0.05, scale: 0.9 },
        ],
  };
}

interface BridgeCfg {
  id: number;
  name: string;
  subtitle: string;
  par: number;
  mode: 'single' | 'twin';
  bumperSpeed: number;
}

function makeBridgeHole(cfg: BridgeCfg): HoleDef {
  const surfaces: HoleDef['surfaces'] = [
    { x: 0, z: 6.2, w: 7.4, d: 4.4, y: 0, kind: 'turf' },
    { x: 0, z: -1.6, w: 7.4, d: 3.4, y: 0.14, kind: 'turf' },
    { x: 0, z: -6.2, w: 6.6, d: 4.6, y: 0, kind: 'turf' },
  ];
  const ramps: HoleDef['ramps'] = [
    { x: 0, z: -3.6, w: 3.8, d: 0.8, yStart: 0.14, yEnd: 0, axis: 'z', kind: 'wood' },
  ];
  if (cfg.mode === 'single') {
    surfaces.push({ x: 0, z: 1.6, w: 2.5, d: 4.8, y: 0.14, kind: 'wood' });
    ramps.push({ x: 0, z: 4.35, w: 2.5, d: 0.7, yStart: 0, yEnd: 0.14, axis: 'z', kind: 'wood' });
  } else {
    surfaces.push(
      { x: -2.25, z: 1.6, w: 1.9, d: 4.8, y: 0.14, kind: 'wood' },
      { x: 2.25, z: 1.6, w: 1.9, d: 4.8, y: 0.14, kind: 'wood' },
    );
    ramps.push(
      { x: -2.25, z: 4.35, w: 1.9, d: 0.7, yStart: 0, yEnd: 0.14, axis: 'z', kind: 'wood' },
      { x: 2.25, z: 4.35, w: 1.9, d: 0.7, yStart: 0, yEnd: 0.14, axis: 'z', kind: 'wood' },
    );
  }

  return {
    id: cfg.id,
    name: cfg.name,
    subtitle: cfg.subtitle,
    theme: 'bridges',
    par: cfg.par,
    tableW: 11.4,
    tableD: 18.8,
    tee: { x: 0, z: 7.3, y: 0 },
    cup: { x: 0, z: -6.8, y: 0 },
    aimHintYaw: 0,
    surfaces,
    ramps,
    waterZones: [
      { x: 0, z: 1.6, w: 7.4, d: 4.8, y: -0.22 },
      { x: 0, z: -3.6, w: 7.4, d: 1.0, y: -0.22 },
    ],
    walls: [
      ...rectBorderWalls(0, 0, 7.6, 17.0, -0.02, 'oak', 0.38, 0.56, 0.72),
      rail(-2.6, -7.65, 2.2, Math.PI / 4, 0, 'cream'),
      rail(2.6, -7.65, 2.2, -Math.PI / 4, 0, 'cream'),
    ],
    bumpers: [
      { x: 0, z: -1.6, yBase: 0.14, radius: 0.48, height: 0.58, kind: 'stone' },
    ],
    movingBumpers: [
      { x: 0, z: -5.2, yBase: 0, radius: 0.38, height: 0.56, dx: 2.0, dz: 0, speed: cfg.bumperSpeed, phase: 0, restitution: 0.92, kind: 'vermilion' },
      { x: 0, z: 5.0, yBase: 0, radius: 0.36, height: 0.56, dx: 2.1, dz: 0, speed: cfg.bumperSpeed * 0.85, phase: Math.PI / 2, restitution: 0.9, kind: 'brass' },
    ],
    rotatingBars: [],
    props: [
      { kind: 'lilypad', x: cfg.mode === 'single' ? -2.3 : 0, z: 2.2, y: -0.2, scale: 1.05 },
      { kind: 'lilypad', x: cfg.mode === 'single' ? 2.2 : -0.35, z: 1.1, y: -0.2, scale: 0.85 },
      { kind: 'pagodaRoof', x: 0, z: -1.6, y: 0.14, scale: 0.82 },
      { kind: 'lantern', x: -4.4, z: 4.1, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 4.4, z: -3.2, y: -0.05, scale: 0.95 },
      { kind: 'cypress', x: -4.6, z: -6.5, y: -0.05, scale: 1.05 },
      { kind: 'pine', x: 4.7, z: 5.5, y: -0.05, scale: 0.98 },
    ],
  };
}

interface WindmillCfg {
  id: number;
  name: string;
  subtitle: string;
  par: number;
  bladeSpeed: number;
  upperHeight: number;
  hasMovingGuard: boolean;
}

function makeWindmillHole(cfg: WindmillCfg): HoleDef {
  const h = cfg.upperHeight;
  return {
    id: cfg.id,
    name: cfg.name,
    subtitle: cfg.subtitle,
    theme: 'windmill',
    par: cfg.par,
    tableW: 10.6,
    tableD: 18.2,
    tee: { x: 0, z: 6.9, y: 0 },
    cup: { x: 0, z: -6.1, y: h },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 4.5, w: 6.8, d: 6.8, y: 0, kind: 'turf' },
      { x: 0, z: -4.9, w: 6.8, d: 6.0, y: h, kind: 'turf' },
      { x: 0, z: 2.2, w: 2.4, d: 1.6, y: 0.015, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 11.2 },
    ],
    ramps: [
      { x: 0, z: -0.4, w: 4.6, d: 3.0, yStart: 0, yEnd: h, axis: 'z', kind: 'wood' },
    ],
    waterZones: [],
    walls: [
      rail(0, 8.11, 7.64, 0, 0, 'oak'),
      rail(-3.61, 4.5, 6.8, Math.PI / 2, 0, 'oak'),
      rail(3.61, 4.5, 6.8, Math.PI / 2, 0, 'oak'),
      rail(-2.85, 1.1, 1.1, 0, 0, 'cream'),
      rail(2.85, 1.1, 1.1, 0, 0, 'cream'),
      rail(-2.48, -0.4, 3.0, Math.PI / 2, h * 0.45, 'oak', 0.36, 0.85),
      rail(2.48, -0.4, 3.0, Math.PI / 2, h * 0.45, 'oak', 0.36, 0.85),
      rail(-2.85, -1.9, 1.1, 0, h, 'cream'),
      rail(2.85, -1.9, 1.1, 0, h, 'cream'),
      rail(-3.61, -4.9, 6.0, Math.PI / 2, h, 'oak'),
      rail(3.61, -4.9, 6.0, Math.PI / 2, h, 'oak'),
      rail(0, -8.11, 7.64, 0, h, 'oak'),
      rail(-2.65, -7.15, 2.2, Math.PI / 4, h, 'cream'),
      rail(2.65, -7.15, 2.2, -Math.PI / 4, h, 'cream'),
    ],
    bumpers: [
      { x: -1.95, z: -4.4, yBase: h, radius: 0.38, height: 0.55, kind: 'stone' },
      { x: 1.95, z: -4.4, yBase: h, radius: 0.38, height: 0.55, kind: 'stone' },
    ],
    movingBumpers: cfg.hasMovingGuard
      ? [{ x: 0, z: 4.1, yBase: 0, radius: 0.4, height: 0.6, dx: 2.0, dz: 0, speed: 1.55, phase: 0, restitution: 0.92, kind: 'brass' }]
      : [],
    rotatingBars: [
      { x: 0, z: -1.48, yBase: h, bladeRadius: 1.88, thickness: 0.34, hubHeight: 1.98, blades: 4, speed: cfg.bladeSpeed, phase: 0.3, style: 'windmill' },
    ],
    props: [
      { kind: 'windmillHouse', x: 0, z: -2.4, y: h, scale: 1.0 },
      { kind: 'cypress', x: -4.3, z: -6.4, y: -0.05, scale: 1.1 },
      { kind: 'cypress', x: 4.3, z: -5.8, y: -0.05, scale: 1.0 },
      { kind: 'pine', x: -4.45, z: 3.8, y: -0.05, scale: 0.94 },
      { kind: 'lantern', x: -4.2, z: -2.4, y: -0.05, scale: 0.95 },
      { kind: 'lantern', x: 4.2, z: -2.4, y: -0.05, scale: 0.95 },
    ],
  };
}

interface TerraceCfg {
  id: number;
  name: string;
  subtitle: string;
  par: number;
  gateSpeed: number;
  tierStep: number;
}

function makeTerraceHole(cfg: TerraceCfg): HoleDef {
  const t1 = cfg.tierStep;
  const t2 = cfg.tierStep * 2;
  return {
    id: cfg.id,
    name: cfg.name,
    subtitle: cfg.subtitle,
    theme: 'terrace',
    par: cfg.par,
    tableW: 10.6,
    tableD: 20.0,
    tee: { x: 0, z: 8.1, y: 0 },
    cup: { x: 0, z: -7.5, y: t2 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 6.6, w: 6.8, d: 5.2, y: 0, kind: 'turf' },
      { x: 0, z: 0.0, w: 6.8, d: 4.4, y: t1, kind: 'turf' },
      { x: 0, z: -6.6, w: 6.8, d: 5.2, y: t2, kind: 'turf' },
      { x: -2.5, z: 0.0, w: 1.4, d: 2.2, y: t1 + 0.015, kind: 'sand' },
      { x: 2.5, z: 0.0, w: 1.4, d: 2.2, y: t1 + 0.015, kind: 'sand' },
    ],
    ramps: [
      { x: 0, z: 3.1, w: 4.2, d: 1.8, yStart: 0, yEnd: t1, axis: 'z', kind: 'stone' },
      { x: 0, z: -3.1, w: 4.2, d: 1.8, yStart: t1, yEnd: t2, axis: 'z', kind: 'stone' },
    ],
    waterZones: [],
    walls: [
      rail(0, 9.41, 7.64, 0, 0, 'hedge'),
      rail(-3.61, 6.6, 5.2, Math.PI / 2, 0, 'hedge'),
      rail(3.61, 6.6, 5.2, Math.PI / 2, 0, 'hedge'),
      rail(-2.85, 4.0, 1.3, 0, 0, 'stone'),
      rail(2.85, 4.0, 1.3, 0, 0, 'stone'),
      rail(-2.28, 3.1, 1.8, Math.PI / 2, t1 * 0.45, 'stone', 0.34, 0.78),
      rail(2.28, 3.1, 1.8, Math.PI / 2, t1 * 0.45, 'stone', 0.34, 0.78),
      rail(-3.61, 0.0, 4.4, Math.PI / 2, t1, 'hedge'),
      rail(3.61, 0.0, 4.4, Math.PI / 2, t1, 'hedge'),
      rail(-2.85, 2.2, 1.3, 0, t1, 'stone'),
      rail(2.85, 2.2, 1.3, 0, t1, 'stone'),
      rail(-2.85, -2.2, 1.3, 0, t1, 'stone'),
      rail(2.85, -2.2, 1.3, 0, t1, 'stone'),
      rail(-2.28, -3.1, 1.8, Math.PI / 2, t1 + t1 * 0.45, 'stone', 0.34, 0.78),
      rail(2.28, -3.1, 1.8, Math.PI / 2, t1 + t1 * 0.45, 'stone', 0.34, 0.78),
      rail(-3.61, -6.6, 5.2, Math.PI / 2, t2, 'hedge'),
      rail(3.61, -6.6, 5.2, Math.PI / 2, t2, 'hedge'),
      rail(-2.85, -4.0, 1.3, 0, t2, 'stone'),
      rail(2.85, -4.0, 1.3, 0, t2, 'stone'),
      rail(0, -9.41, 7.64, 0, t2, 'hedge'),
      rail(-2.6, -8.4, 2.2, Math.PI / 4, t2, 'cream'),
      rail(2.6, -8.4, 2.2, -Math.PI / 4, t2, 'cream'),
    ],
    bumpers: [
      { x: 0, z: 0.0, yBase: t1, radius: 0.48, height: 0.6, kind: 'stone' },
    ],
    movingBumpers: [
      { x: 0, z: -5.4, yBase: t2, radius: 0.44, height: 0.68, dx: 2.1, dz: 0, speed: cfg.gateSpeed, phase: 0, restitution: 0.88, kind: 'topiary', shape: 'block', blockW: 1.4, blockD: 0.5 },
      { x: 0, z: 5.2, yBase: 0, radius: 0.38, height: 0.58, dx: 2.0, dz: 0, speed: cfg.gateSpeed * 0.9, phase: Math.PI, restitution: 0.88, kind: 'topiary' },
    ],
    rotatingBars: [],
    props: themeProps('terrace', 3.6, 9.4),
  };
}

interface FinaleCfg {
  id: number;
  name: string;
  subtitle: string;
  par: number;
  bladeSpeed: number;
  bumperSpeed: number;
}

function makeConservatoryHole(cfg: FinaleCfg): HoleDef {
  return {
    id: cfg.id,
    name: cfg.name,
    subtitle: cfg.subtitle,
    theme: 'conservatory',
    par: cfg.par,
    tableW: 12.2,
    tableD: 21.8,
    tee: { x: 0, z: 9.0, y: 0 },
    cup: { x: 0, z: -8.3, y: 0.65 },
    aimHintYaw: 0,
    surfaces: [
      { x: 0, z: 7.4, w: 7.6, d: 5.2, y: 0, kind: 'turf' },
      { x: 0, z: 0.2, w: 8.6, d: 5.4, y: 0.65, kind: 'turf' },
      { x: -3.2, z: 0.2, w: 1.6, d: 2.6, y: 0.665, kind: 'sand' },
      { x: 3.2, z: 0.2, w: 1.6, d: 2.6, y: 0.665, kind: 'sand' },
      { x: 0, z: -2.0, w: 2.2, d: 1.4, y: 0.665, kind: 'boost', boostDirX: 0, boostDirZ: -1, boostStrength: 11.4 },
      { x: 0, z: -7.1, w: 8.0, d: 5.6, y: 0.65, kind: 'turf' },
      { x: 0, z: -3.4, w: 4.8, d: 2.0, y: 0.65, kind: 'wood' },
    ],
    ramps: [
      { x: 0, z: 3.85, w: 4.8, d: 1.9, yStart: 0, yEnd: 0.65, axis: 'z', kind: 'wood' },
    ],
    waterZones: [
      { x: -3.2, z: -3.4, w: 2.2, d: 2.0, y: 0.28 },
      { x: 3.2, z: -3.4, w: 2.2, d: 2.0, y: 0.28 },
    ],
    walls: [
      rail(0, 10.21, 8.44, 0, 0, 'brass'),
      rail(-4.01, 7.4, 5.2, Math.PI / 2, 0, 'brass'),
      rail(4.01, 7.4, 5.2, Math.PI / 2, 0, 'brass'),
      rail(-3.2, 4.8, 1.7, 0, 0, 'cream'),
      rail(3.2, 4.8, 1.7, 0, 0, 'cream'),
      rail(-2.58, 3.85, 1.9, Math.PI / 2, 0.3, 'brass', 0.36, 0.85),
      rail(2.58, 3.85, 1.9, Math.PI / 2, 0.3, 'brass', 0.36, 0.85),
      rail(-4.51, 0.2, 5.4, Math.PI / 2, 0.65, 'brass'),
      rail(4.51, 0.2, 5.4, Math.PI / 2, 0.65, 'brass'),
      rail(-3.45, 2.9, 2.1, 0, 0.65, 'cream'),
      rail(3.45, 2.9, 2.1, 0, 0.65, 'cream'),
      rail(-3.45, -2.5, 2.1, 0, 0.65, 'cream'),
      rail(3.45, -2.5, 2.1, 0, 0.65, 'cream'),
      rail(-2.56, -3.4, 2.0, Math.PI / 2, 0.65, 'oak', 0.26, 0.38),
      rail(2.56, -3.4, 2.0, Math.PI / 2, 0.65, 'oak', 0.26, 0.38),
      rail(-4.21, -7.1, 5.6, Math.PI / 2, 0.65, 'brass'),
      rail(4.21, -7.1, 5.6, Math.PI / 2, 0.65, 'brass'),
      rail(-3.2, -4.3, 2.0, 0, 0.65, 'cream'),
      rail(3.2, -4.3, 2.0, 0, 0.65, 'cream'),
      rail(0, -10.11, 8.84, 0, 0.65, 'brass'),
      rail(-3.05, -9.0, 2.8, Math.PI / 4, 0.65, 'brass', 0.4, 0.65, 0.85),
      rail(3.05, -9.0, 2.8, -Math.PI / 4, 0.65, 'brass', 0.4, 0.65, 0.85),
    ],
    bumpers: [
      { x: -1.85, z: -6.8, yBase: 0.65, radius: 0.48, height: 0.68, restitution: 0.98, kind: 'brass' },
      { x: 1.85, z: -6.8, yBase: 0.65, radius: 0.48, height: 0.68, restitution: 0.98, kind: 'brass' },
    ],
    movingBumpers: [
      { x: 0, z: 0.85, yBase: 0.65, radius: 0.42, height: 0.62, dx: 2.3, dz: 0, speed: cfg.bumperSpeed, phase: 0, restitution: 0.95, kind: 'brass' },
      { x: 0, z: -5.5, yBase: 0.65, radius: 0.38, height: 0.62, dx: 2.2, dz: 0, speed: cfg.bumperSpeed + 0.28, phase: Math.PI / 2, restitution: 0.95, kind: 'vermilion' },
    ],
    rotatingBars: [
      { x: 0, z: -3.28, yBase: 0.65, bladeRadius: 1.72, thickness: 0.28, hubHeight: 1.82, blades: 4, speed: cfg.bladeSpeed, phase: 0.4, style: 'windmill' },
    ],
    props: [
      { kind: 'windmillHouse', x: 0, z: -4.15, y: 0.65, scale: 0.9 },
      { kind: 'clockTower', x: -5.2, z: -8.6, y: -0.05, scale: 0.95 },
      { kind: 'lighthouse', x: 5.2, z: -8.6, y: -0.05, scale: 0.88 },
      { kind: 'cypress', x: -5.1, z: 5.8, y: -0.05, scale: 1.1 },
      { kind: 'cypress', x: 5.1, z: 5.8, y: -0.05, scale: 1.1 },
      { kind: 'lantern', x: -5.0, z: 0.2, y: -0.05, scale: 1.0 },
      { kind: 'lantern', x: 5.0, z: 0.2, y: -0.05, scale: 1.0 },
    ],
  };
}

export const EXTRA_COURSES: HoleDef[] = [
  makeCorridorHole({
    id: 10, name: 'Huş Koridoru', subtitle: 'İkiz hareketli tamponların arasından dar bahçe yolunu geç.',
    theme: 'meadow', par: 3, width: 6.8, length: 14.0, wallKind: 'oak', bumpersCount: 2, hasBoost: true, hasSand: false, sweeperCount: 2, sweeperSpeed: 1.4,
  }),
  makeDoglegHole({
    id: 11, name: 'Sedir Virajı', subtitle: 'Batıdaki kumtaşı köşeden sektirip sola temiz bir iniş yap.',
    theme: 'dunes', par: 3, direction: 'left', surfaceKind: 'turf', speed: 1.55, hasFerry: false,
  }),
  makeWindmillHole({
    id: 12, name: 'Değirmen Sırtı', subtitle: 'Hız şeritli sedir rampayı dönen kanatlarla zamanla.',
    par: 4, bladeSpeed: 1.32, upperHeight: 0.6, hasMovingGuard: true,
  }),
  makeBridgeHole({
    id: 13, name: 'Kobalt Geçit', subtitle: 'Koi havuzu üzerindeki tek dar köprüde dengeyi koru.',
    par: 4, mode: 'single', bumperSpeed: 1.65,
  }),
  makeCorridorHole({
    id: 14, name: 'Sarkaç Avlusu', subtitle: 'Pirinç tamponlar ve çift saat kolu arasında sektir.',
    theme: 'clockwork', par: 3, width: 8.6, length: 14.6, wallKind: 'brass', bumpersCount: 3, hasBoost: true, hasSand: false, sweeperCount: 1, sweeperSpeed: 1.85, hasGate: true,
  }),
  makeTerraceHole({
    id: 15, name: 'Servi Basamakları', subtitle: 'Kayan çit bloklarını aşarak iki teras yukarı tırman.',
    par: 4, gateSpeed: 1.55, tierStep: 0.45,
  }),
  makeDoglegHole({
    id: 16, name: 'Fener Dönemeci', subtitle: 'Deniz feneri koyunun sağından dolaşıp feribot bloğunu geç.',
    theme: 'harbor', par: 4, direction: 'right', surfaceKind: 'wood', speed: 1.7, hasFerry: true,
  }),
  makeCorridorHole({
    id: 17, name: 'Yonca Çatalı', subtitle: 'Yan kum havuzlarını ve hızlı çayır tamponlarını atlat.',
    theme: 'willow', par: 3, width: 8.4, length: 14.4, wallKind: 'oak', bumpersCount: 2, hasBoost: false, hasSand: true, sweeperCount: 2, sweeperSpeed: 1.6,
  }),
  makeConservatoryHole({
    id: 18, name: 'Cam Sera Zirvesi', subtitle: 'Rampa, yel değirmeni, hız bandı ve havuzların orta etabı.',
    par: 5, bladeSpeed: 1.35, bumperSpeed: 1.85,
  }),
  makeCorridorHole({
    id: 19, name: 'Çam Engeli', subtitle: 'Üç zamanlı tampon dar yeşil koridoru çaprazlama tarıyor.',
    theme: 'meadow', par: 3, width: 6.8, length: 15.2, wallKind: 'oak', bumpersCount: 0, hasBoost: true, hasSand: false, sweeperCount: 3, sweeperSpeed: 1.5,
  }),
  makeDoglegHole({
    id: 20, name: 'Serap Dönüşü', subtitle: 'Çöl kumunu aşmak için hız bandını sonuna kadar kullan.',
    theme: 'dunes', par: 4, direction: 'right', surfaceKind: 'turf', speed: 1.82, hasFerry: false,
  }),
  makeBridgeHole({
    id: 21, name: 'Fener Köprüsü', subtitle: 'İkiz köprülerden geçip hızlı korunan ada deliğine ulaş.',
    par: 4, mode: 'twin', bumperSpeed: 1.9,
  }),
  makeCorridorHole({
    id: 22, name: 'Dişli Sarmalı', subtitle: 'Hızlı dönen saat kolları orta langırt deliğini çevreliyor.',
    theme: 'clockwork', par: 4, width: 8.8, length: 15.0, wallKind: 'brass', bumpersCount: 3, hasBoost: true, hasSand: false, sweeperCount: 2, sweeperSpeed: 1.75, hasGate: true,
  }),
  makeWindmillHole({
    id: 23, name: 'Kızıl Değirmen', subtitle: 'Daha dik rampa ve ters dönen kanatlar temiz zamanlama ister.',
    par: 4, bladeSpeed: -1.45, upperHeight: 0.68, hasMovingGuard: true,
  }),
  makeTerraceHole({
    id: 24, name: 'Sarmaşık Gezintisi', subtitle: 'Yükselen çit teraslarında daha seri kapı devriyeleri var.',
    par: 4, gateSpeed: 1.82, tierStep: 0.48,
  }),
  makeDoglegHole({
    id: 25, name: 'Liman Kızağı', subtitle: 'Sola kıvrılan ahşap iskelede hareketli feribota dikkat.',
    theme: 'harbor', par: 4, direction: 'left', surfaceKind: 'wood', speed: 1.9, hasFerry: true,
  }),
  makeCorridorHole({
    id: 26, name: 'İkiz Söğütler', subtitle: 'Kum havuzları ve pirinç tamponlarla dolu geniş parkur.',
    theme: 'willow', par: 4, width: 8.8, length: 15.4, wallKind: 'oak', bumpersCount: 3, hasBoost: false, hasSand: true, sweeperCount: 2, sweeperSpeed: 1.72,
  }),
  makeCorridorHole({
    id: 27, name: 'Kumtaşı Mahzeni', subtitle: 'Hız pediyle kum kenarlarını ve kayan muhafızları aş.',
    theme: 'dunes', par: 3, width: 7.4, length: 14.8, wallKind: 'stone', bumpersCount: 2, hasBoost: true, hasSand: true, sweeperCount: 2, sweeperSpeed: 1.78,
  }),
  makeCorridorHole({
    id: 28, name: 'Pirinç Hisar', subtitle: 'Üç süpürücü tampon ve dönen kolların hassas langırt kalesi.',
    theme: 'clockwork', par: 4, width: 9.0, length: 15.8, wallKind: 'brass', bumpersCount: 3, hasBoost: true, hasSand: false, sweeperCount: 3, sweeperSpeed: 1.65, hasGate: true,
  }),
  makeBridgeHole({
    id: 29, name: 'Gökyüzü Köprüsü', subtitle: 'Tek dar havuz köprüsünden hızlı tampon ritmiyle geç.',
    par: 5, mode: 'single', bumperSpeed: 2.05,
  }),
  makeConservatoryHole({
    id: 30, name: 'İmparatorluk Serası', subtitle: 'Rampa, değirmen, hız bandı ve havuzların büyük 30. delik sınavı.',
    par: 5, bladeSpeed: -1.55, bumperSpeed: 2.1,
  }),
];
