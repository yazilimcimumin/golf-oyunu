export type GameMode = 'title' | 'playing' | 'paused' | 'holeComplete' | 'courseComplete';

export type CameraPreset = 'follow' | 'overview' | 'low';

export type SurfaceKind = 'turf' | 'sand' | 'boost' | 'wood' | 'ice' | 'conveyor';

export interface SurfaceRect {
  x: number;
  z: number;
  w: number;
  d: number;
  y: number;
  kind: SurfaceKind;
  boostDirX?: number;
  boostDirZ?: number;
  boostStrength?: number;
  /** Used by 'conveyor' surfaces: steady drift direction & speed (units/sec). */
  conveyorDirX?: number;
  conveyorDirZ?: number;
  conveyorSpeed?: number;
}

export interface PortalPairDef {
  id: string;
  color: 'teal' | 'gold' | 'violet' | 'coral';
  a: { x: number; z: number; y: number };
  b: { x: number; z: number; y: number };
  radius?: number;
  /** Optional one-way warp from A -> B only. Defaults to bidirectional. */
  oneWay?: boolean;
  /** Optional exit velocity direction override (unit vector). */
  exitDirX?: number;
  exitDirZ?: number;
  /** Optional minimum exit speed boost. */
  exitMinSpeed?: number;
}

export interface ForceFieldDef {
  x: number;
  z: number;
  yBase?: number;
  radius: number;
  kind: 'attract' | 'repel';
  strength: number;
}

export interface JumpPadDef {
  x: number;
  z: number;
  yBase?: number;
  w: number;
  d: number;
  jumpVy: number;
  /** Optional slight forward kick along X/Z. */
  boostDirX?: number;
  boostDirZ?: number;
  boostSpeed?: number;
}

export interface RampDef {
  x: number;
  z: number;
  w: number;
  d: number;
  /** For axis='z': height at +d/2 (south/near edge). For axis='x': height at -w/2 (west/left edge). */
  yStart: number;
  /** For axis='z': height at -d/2 (north/far edge). For axis='x': height at +w/2 (east/right edge). */
  yEnd: number;
  axis: 'x' | 'z';
  kind?: 'wood' | 'turf' | 'stone' | 'ice';
}

export interface WaterZone {
  x: number;
  z: number;
  w: number;
  d: number;
  y: number;
}

export type WallKind = 'oak' | 'cream' | 'stone' | 'hedge' | 'brass' | 'brick';

export interface WallDef {
  x: number;
  z: number;
  length: number;
  thickness: number;
  height?: number;
  /** Rotation in radians around Y axis (0 = oriented along X axis). */
  angle?: number;
  yBase?: number;
  restitution?: number;
  kind?: WallKind;
}

export interface BumperDef {
  x: number;
  z: number;
  yBase?: number;
  radius: number;
  height?: number;
  restitution?: number;
  kind?: 'brass' | 'terracotta' | 'stone' | 'wood';
}

export interface MovingBumperDef {
  x: number;
  z: number;
  yBase?: number;
  radius: number;
  height?: number;
  /** Patrol offset along X/Z from center (x, z). */
  dx: number;
  dz: number;
  speed: number;
  phase?: number;
  restitution?: number;
  kind?: 'brass' | 'vermilion' | 'beetle' | 'ferry' | 'topiary';
  /** Optional box dimensions instead of circular cylinder for sliding gates/blocks. */
  shape?: 'cylinder' | 'block';
  blockW?: number;
  blockD?: number;
}

export interface RotatingBarDef {
  x: number;
  z: number;
  yBase?: number;
  /** Total span of each blade from center outward. */
  bladeRadius: number;
  thickness: number;
  /** Height of center hub above yBase (used for windmill visual framing). */
  hubHeight?: number;
  /** Number of evenly spaced radial blades (1, 2, or 4). */
  blades: 1 | 2 | 4;
  speed: number;
  phase?: number;
  style?: 'windmill' | 'clockwork' | 'gate';
}

export type PropKind =
  | 'cypress'
  | 'pine'
  | 'lantern'
  | 'arch'
  | 'windmillHouse'
  | 'lighthouse'
  | 'rock'
  | 'cactus'
  | 'lilypad'
  | 'pagodaRoof'
  | 'clockTower'
  | 'bench'
  | 'flowerBed'
  | 'crate'
  | 'mushroom'
  | 'bush'
  | 'hedgeBall'
  | 'flagPole';

export interface PropDef {
  kind: PropKind;
  x: number;
  z: number;
  y: number;
  scale?: number;
  rotation?: number;
  color?: number;
}

export type CourseTheme = 'meadow' | 'willow' | 'windmill' | 'dunes' | 'bridges' | 'clockwork' | 'terrace' | 'harbor' | 'conservatory';

export interface HoleDef {
  id: number;
  name: string;
  subtitle: string;
  theme: CourseTheme;
  par: number;
  tableW: number;
  tableD: number;
  tableY?: number;
  tee: { x: number; z: number; y: number };
  cup: { x: number; z: number; y: number };
  /** Initial camera yaw/pitch hint toward fairway */
  aimHintYaw: number;
  surfaces: SurfaceRect[];
  ramps: RampDef[];
  waterZones: WaterZone[];
  walls: WallDef[];
  bumpers: BumperDef[];
  movingBumpers: MovingBumperDef[];
  rotatingBars: RotatingBarDef[];
  portals?: PortalPairDef[];
  forceFields?: ForceFieldDef[];
  jumpPads?: JumpPadDef[];
  props: PropDef[];
}

export interface BallState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  safeX: number;
  safeY: number;
  safeZ: number;
  isMoving: boolean;
  restTimer: number;
  sunk: boolean;
  sinkProgress: number;
  onGround: boolean;
  currentSurface: SurfaceKind;
  spinAngleX: number;
  spinAngleZ: number;
  portalCooldown?: number;
  jumpCooldown?: number;
}

export type PhysicsEventType =
  | 'wall'
  | 'bumper'
  | 'movingBumper'
  | 'blade'
  | 'boost'
  | 'sand'
  | 'water'
  | 'portal'
  | 'jump'
  | 'cupRim'
  | 'sunk';

export interface PhysicsEvent {
  type: PhysicsEventType;
  x: number;
  y: number;
  z: number;
  intensity: number;
}

export interface HoleScore {
  holeId: number;
  par: number;
  strokes: number | null;
}

export interface HudSnapshot {
  mode: GameMode;
  holeIndex: number;
  totalHoles: number;
  holeName: string;
  holeSubtitle: string;
  par: number;
  strokes: number;
  totalStrokes: number;
  totalParPlayed: number;
  totalCoursePar: number;
  scores: HoleScore[];
  isMoving: boolean;
  isAiming: boolean;
  aimPower: number;
  cameraPreset: CameraPreset;
  muted: boolean;
  lastEventLabel: string | null;
  holeResultLabel: string | null;
  holeResultDelta: number | null;
  holesInOne: number;
  bestRound: number | null;
  waterPenaltyFlash: number;
}

export const BALL_RADIUS = 0.22;
export const CUP_RADIUS = 0.36;
export const MAX_SHOT_SPEED = 17.5;
export const DEFAULT_WALL_HEIGHT = 0.56;
