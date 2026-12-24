import {
  BALL_RADIUS,
  CUP_RADIUS,
  DEFAULT_WALL_HEIGHT,
  MAX_SHOT_SPEED,
  type BallState,
  type HoleDef,
  type MovingBumperDef,
  type PhysicsEvent,
  type RotatingBarDef,
  type SurfaceKind,
} from './types';

export interface SurfaceSample {
  found: boolean;
  y: number;
  kind: SurfaceKind;
  slopeX: number; // dy/dx
  slopeZ: number; // dy/dz
  boostDirX: number;
  boostDirZ: number;
  boostStrength: number;
  conveyorDirX: number;
  conveyorDirZ: number;
  conveyorSpeed: number;
  inWater: boolean;
  waterY: number;
}

export interface MovingBumperState {
  x: number;
  z: number;
  vx: number;
  vz: number;
  yBase: number;
}

export interface RotatingBarState {
  angle: number;
  angularSpeed: number;
}

export interface PhysicsStepResult {
  events: PhysicsEvent[];
  sunkNow: boolean;
  waterPenalty: boolean;
}

const GRAVITY = 19.5;
const SUBSTEPS = 8;
const REST_SPEED_THRESHOLD = 0.14;
const REST_TIME_REQUIRED = 0.28;
const MAX_CUP_CAPTURE_SPEED = 8.4;

export function createBallAtTee(hole: HoleDef): BallState {
  return {
    x: hole.tee.x,
    y: hole.tee.y + BALL_RADIUS,
    z: hole.tee.z,
    vx: 0,
    vy: 0,
    vz: 0,
    safeX: hole.tee.x,
    safeY: hole.tee.y + BALL_RADIUS,
    safeZ: hole.tee.z,
    isMoving: false,
    restTimer: 0,
    sunk: false,
    sinkProgress: 0,
    onGround: true,
    currentSurface: 'turf',
    spinAngleX: 0,
    spinAngleZ: 0,
    portalCooldown: 0,
    jumpCooldown: 0,
  };
}

export function launchBall(ball: BallState, dirX: number, dirZ: number, powerNormalized: number): boolean {
  if (ball.isMoving || ball.sunk) return false;
  const clampedPower = Math.max(0.05, Math.min(1, powerNormalized));
  const len = Math.hypot(dirX, dirZ);
  if (len < 1e-5) return false;
  const nx = dirX / len;
  const nz = dirZ / len;
  const speed = clampedPower * MAX_SHOT_SPEED;

  ball.safeX = ball.x;
  ball.safeY = ball.y;
  ball.safeZ = ball.z;
  ball.vx = nx * speed;
  ball.vz = nz * speed;
  ball.vy = 0;
  ball.isMoving = true;
  ball.restTimer = 0;
  return true;
}

export function getMovingBumperState(def: MovingBumperDef, time: number): MovingBumperState {
  const phase = def.phase ?? 0;
  const w = def.speed;
  const s = Math.sin(time * w + phase);
  const c = Math.cos(time * w + phase);
  return {
    x: def.x + def.dx * s,
    z: def.z + def.dz * s,
    vx: def.dx * c * w,
    vz: def.dz * c * w,
    yBase: def.yBase ?? 0,
  };
}

export function getRotatingBarState(def: RotatingBarDef, time: number): RotatingBarState {
  const phase = def.phase ?? 0;
  return {
    angle: phase + time * def.speed,
    angularSpeed: def.speed,
  };
}

export function sampleSurfaceAt(hole: HoleDef, x: number, z: number, ballY = 0): SurfaceSample {
  let found = false;
  let bestY = -Infinity;
  let bestKind: SurfaceKind = 'turf';
  let slopeX = 0;
  let slopeZ = 0;
  let boostDirX = 0;
  let boostDirZ = 0;
  let boostStrength = 0;
  let conveyorDirX = 0;
  let conveyorDirZ = 0;
  let conveyorSpeed = 0;

  // Check ramps first (exact continuous elevation)
  for (let i = 0; i < hole.ramps.length; i++) {
    const r = hole.ramps[i];
    const hw = r.w / 2;
    const hd = r.d / 2;
    if (x >= r.x - hw && x <= r.x + hw && z >= r.z - hd && z <= r.z + hd) {
      let y = 0;
      let sx = 0;
      let sz = 0;
      if (r.axis === 'z') {
        // yStart at +d/2, yEnd at -d/2
        const t = (r.z + hd - z) / r.d;
        y = r.yStart + (r.yEnd - r.yStart) * t;
        sz = -(r.yEnd - r.yStart) / r.d;
      } else {
        // yStart at -w/2, yEnd at +w/2
        const t = (x - (r.x - hw)) / r.w;
        y = r.yStart + (r.yEnd - r.yStart) * t;
        sx = (r.yEnd - r.yStart) / r.w;
      }
      // Prefer highest reachable surface below/near the ball
      if (y <= ballY + 0.55 && y >= bestY) {
        found = true;
        bestY = y;
        bestKind = r.kind === 'turf' ? 'turf' : r.kind === 'ice' ? 'ice' : 'wood';
        slopeX = sx;
        slopeZ = sz;
        boostDirX = 0;
        boostDirZ = 0;
        boostStrength = 0;
        conveyorDirX = 0;
        conveyorDirZ = 0;
        conveyorSpeed = 0;
      }
    }
  }

  // Check flat surfaces (sand/boost/conveyor/ice overlays win over base turf at same height)
  for (let i = 0; i < hole.surfaces.length; i++) {
    const s = hole.surfaces[i];
    const hw = s.w / 2;
    const hd = s.d / 2;
    if (x >= s.x - hw && x <= s.x + hw && z >= s.z - hd && z <= s.z + hd) {
      if (s.y <= ballY + 0.55 && s.y >= bestY - 1e-4) {
        const preferOverlay =
          Math.abs(s.y - bestY) < 0.04 &&
          (s.kind === 'sand' || s.kind === 'boost' || s.kind === 'conveyor' || s.kind === 'ice');
        if (!found || s.y > bestY + 1e-4 || preferOverlay) {
          found = true;
          bestY = s.y;
          bestKind = s.kind;
          slopeX = 0;
          slopeZ = 0;
          boostDirX = s.boostDirX ?? 0;
          boostDirZ = s.boostDirZ ?? 0;
          boostStrength = s.boostStrength ?? 0;
          conveyorDirX = s.conveyorDirX ?? 0;
          conveyorDirZ = s.conveyorDirZ ?? 0;
          conveyorSpeed = s.conveyorSpeed ?? 0;
        }
      }
    }
  }

  // If no solid surface found directly underneath, check water zones
  let inWater = false;
  let waterY = -0.22;
  if (!found) {
    for (let i = 0; i < hole.waterZones.length; i++) {
      const wz = hole.waterZones[i];
      if (x >= wz.x - wz.w / 2 && x <= wz.x + wz.w / 2 && z >= wz.z - wz.d / 2 && z <= wz.z + wz.d / 2) {
        inWater = true;
        waterY = wz.y;
        break;
      }
    }
  }

  return {
    found,
    y: found ? bestY : waterY,
    kind: bestKind,
    slopeX,
    slopeZ,
    boostDirX,
    boostDirZ,
    boostStrength,
    conveyorDirX,
    conveyorDirZ,
    conveyorSpeed,
    inWater,
    waterY,
  };
}

function resolveCircleVsOBB(
  ball: BallState,
  cx: number,
  cz: number,
  halfLen: number,
  halfThick: number,
  angle: number,
  restitution: number,
  extraVx = 0,
  extraVz = 0,
): { hit: boolean; intensity: number } {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  // Transform ball center relative to OBB center into OBB local frame
  const relX = ball.x - cx;
  const relZ = ball.z - cz;
  const localX = relX * cos - relZ * sin;
  const localZ = relX * sin + relZ * cos;

  const clampedX = Math.max(-halfLen, Math.min(halfLen, localX));
  const clampedZ = Math.max(-halfThick, Math.min(halfThick, localZ));

  let dx = localX - clampedX;
  let dz = localZ - clampedZ;
  const distSq = dx * dx + dz * dz;

  if (distSq >= BALL_RADIUS * BALL_RADIUS) {
    return { hit: false, intensity: 0 };
  }

  let dist = Math.sqrt(distSq);
  let nxLocal = 0;
  let nzLocal = 0;
  let pen = 0;

  if (dist < 1e-6) {
    // Ball center inside box — push out along shallowest axis
    const overlapX = halfLen - Math.abs(localX);
    const overlapZ = halfThick - Math.abs(localZ);
    if (overlapX < overlapZ) {
      nxLocal = localX >= 0 ? 1 : -1;
      pen = overlapX + BALL_RADIUS;
    } else {
      nzLocal = localZ >= 0 ? 1 : -1;
      pen = overlapZ + BALL_RADIUS;
    }
  } else {
    nxLocal = dx / dist;
    nzLocal = dz / dist;
    pen = BALL_RADIUS - dist;
  }

  // Rotate normal back to world space
  const nx = nxLocal * cos + nzLocal * sin;
  const nz = -nxLocal * sin + nzLocal * cos;

  ball.x += nx * (pen + 0.0005);
  ball.z += nz * (pen + 0.0005);

  const relVx = ball.vx - extraVx;
  const relVz = ball.vz - extraVz;
  const vn = relVx * nx + relVz * nz;

  if (vn < 0) {
    const j = -(1 + restitution) * vn;
    ball.vx += nx * j;
    ball.vz += nz * j;
    // Slight tangential friction on contact
    const tx = -nz;
    const tz = nx;
    const vt = relVx * tx + relVz * tz;
    ball.vx -= tx * vt * 0.04;
    ball.vz -= tz * vt * 0.04;
    return { hit: true, intensity: Math.min(1, Math.abs(vn) / 10) };
  }

  // If moving obstacle is pushing ball away
  if (extraVx !== 0 || extraVz !== 0) {
    ball.vx += nx * Math.max(1.2, Math.abs(extraVx * nx + extraVz * nz) * 1.15);
    ball.vz += nz * Math.max(1.2, Math.abs(extraVx * nx + extraVz * nz) * 1.15);
    return { hit: true, intensity: 0.45 };
  }

  return { hit: false, intensity: 0 };
}

function resolveCircleVsCircle(
  ball: BallState,
  cx: number,
  cz: number,
  radius: number,
  restitution: number,
  extraVx = 0,
  extraVz = 0,
): { hit: boolean; intensity: number } {
  const dx = ball.x - cx;
  const dz = ball.z - cz;
  const minDist = BALL_RADIUS + radius;
  const distSq = dx * dx + dz * dz;
  if (distSq >= minDist * minDist) return { hit: false, intensity: 0 };

  const dist = Math.sqrt(distSq);
  const nx = dist > 1e-6 ? dx / dist : 0;
  const nz = dist > 1e-6 ? dz / dist : 1;
  const pen = minDist - dist;

  ball.x += nx * (pen + 0.0005);
  ball.z += nz * (pen + 0.0005);

  const relVx = ball.vx - extraVx;
  const relVz = ball.vz - extraVz;
  const vn = relVx * nx + relVz * nz;

  if (vn < 0) {
    const j = -(1 + restitution) * vn;
    ball.vx += nx * j;
    ball.vz += nz * j;
    return { hit: true, intensity: Math.min(1, Math.abs(vn) / 9) };
  }

  // Add push impulse from moving bumper even if ball was stationary
  const obsVn = extraVx * nx + extraVz * nz;
  if (obsVn > 0) {
    ball.vx += nx * obsVn * 1.45;
    ball.vz += nz * obsVn * 1.45;
    return { hit: true, intensity: Math.min(1, obsVn / 6) };
  }

  return { hit: false, intensity: 0 };
}

function resolveBallVsRotatingBar(
  ball: BallState,
  bar: RotatingBarDef,
  time: number,
): { hit: boolean; intensity: number } {
  const state = getRotatingBarState(bar, time);
  const yBase = bar.yBase ?? 0;

  if (bar.style === 'windmill') {
    // Vertical rotating blades in the X-Y plane at z = bar.z
    const dz = ball.z - bar.z;
    const zThreshold = BALL_RADIUS + 0.22;
    if (Math.abs(dz) > zThreshold) return { hit: false, intensity: 0 };

    const hubY = yBase + (bar.hubHeight ?? 2.05);
    const bladeHalfWidth = bar.thickness * 0.55;
    const step = (Math.PI * 2) / bar.blades;

    for (let i = 0; i < bar.blades; i++) {
      const a = state.angle + i * step;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      // Blade extends along local vector (cos, sin) from (bar.x, hubY) to bladeRadius
      const relX = ball.x - bar.x;
      const relY = ball.y - hubY;
      const proj = relX * cos + relY * sin;
      const perp = -relX * sin + relY * cos;

      if (proj >= -0.15 && proj <= bar.bladeRadius && Math.abs(perp) <= bladeHalfWidth + BALL_RADIUS) {
        // Push ball out along Z away from the windmill blade face
        const signZ = dz >= 0 ? 1 : -1;
        ball.z = bar.z + signZ * (zThreshold + 0.01);
        const speedBefore = Math.hypot(ball.vx, ball.vz);
        ball.vz = signZ * Math.max(3.0, Math.abs(ball.vz) * 0.85);
        // Add slight sideways deflection from spinning blade tangent
        const tangentX = -sin * state.angularSpeed * proj * 0.25;
        ball.vx += tangentX;
        return { hit: true, intensity: Math.min(1, Math.max(0.35, speedBefore / 10)) };
      }
    }
    return { hit: false, intensity: 0 };
  }

  // Horizontal sweeping bar(s) in X-Z plane (clockwork / gate)
  if (Math.abs(ball.y - (yBase + BALL_RADIUS)) > 0.65) return { hit: false, intensity: 0 };
  const step = (Math.PI * 2) / bar.blades;
  let anyHit = false;
  let maxIntensity = 0;

  for (let i = 0; i < bar.blades; i++) {
    const a = state.angle + i * step;
    // Rotate bar so halfLen is along X at angle 'a'
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const cx = bar.x + cos * (bar.bladeRadius * 0.5);
    const cz = bar.z - sin * (bar.bladeRadius * 0.5);

    // Tangential velocity of blade midpoint perpendicular to blade
    const relX = ball.x - bar.x;
    const relZ = ball.z - bar.z;
    const r = Math.hypot(relX, relZ);
    const extraVx = sin * state.angularSpeed * r * 0.55;
    const extraVz = cos * state.angularSpeed * r * 0.55;

    const res = resolveCircleVsOBB(
      ball,
      cx,
      cz,
      bar.bladeRadius * 0.5,
      bar.thickness * 0.5,
      a,
      0.86,
      extraVx,
      extraVz,
    );
    if (res.hit) {
      anyHit = true;
      if (res.intensity > maxIntensity) maxIntensity = res.intensity;
    }
  }

  return { hit: anyHit, intensity: maxIntensity };
}

export function stepBallPhysics(
  hole: HoleDef,
  ball: BallState,
  dt: number,
  worldTime: number,
  isPreview = false,
): PhysicsStepResult {
  const events: PhysicsEvent[] = [];
  if (ball.sunk) {
    ball.sinkProgress = Math.min(1, ball.sinkProgress + dt * 3.0);
    return { events, sunkNow: false, waterPenalty: false };
  }

  const clampedDt = Math.min(Math.max(dt, 0), 0.05);
  const subDt = clampedDt / SUBSTEPS;

  let sunkNow = false;
  let waterPenalty = false;
  let soundCooldownWall = false;
  let soundCooldownBumper = false;
  let soundCooldownBlade = false;
  let soundCooldownBoost = false;

  for (let s = 0; s < SUBSTEPS; s++) {
    const t = worldTime + s * subDt;
    if ((ball.portalCooldown ?? 0) > 0) {
      ball.portalCooldown = Math.max(0, (ball.portalCooldown ?? 0) - subDt);
    }
    if ((ball.jumpCooldown ?? 0) > 0) {
      ball.jumpCooldown = Math.max(0, (ball.jumpCooldown ?? 0) - subDt);
    }

    // 1. Sample surface beneath ball
    const surf = sampleSurfaceAt(hole, ball.x, ball.z, ball.y - BALL_RADIUS);
    ball.currentSurface = surf.kind;

    // Only splash when ball is down near water surface (allows airborne jumps over ponds!)
    if (surf.inWater && !isPreview && ball.y - BALL_RADIUS <= surf.waterY + 0.34) {
      events.push({ type: 'water', x: ball.x, y: surf.waterY, z: ball.z, intensity: 0.9 });
      ball.x = ball.safeX;
      ball.y = ball.safeY;
      ball.z = ball.safeZ;
      ball.vx = 0;
      ball.vy = 0;
      ball.vz = 0;
      ball.isMoving = false;
      ball.restTimer = 0;
      waterPenalty = true;
      break;
    }

    // Hard out-of-bounds safety net
    if (
      Math.abs(ball.x) > hole.tableW * 0.72 ||
      Math.abs(ball.z) > hole.tableD * 0.72 ||
      ball.y < -1.5
    ) {
      if (!isPreview) {
        ball.x = ball.safeX;
        ball.y = ball.safeY;
        ball.z = ball.safeZ;
        ball.vx = 0;
        ball.vy = 0;
        ball.vz = 0;
        ball.isMoving = false;
        ball.restTimer = 0;
        waterPenalty = true;
        events.push({ type: 'water', x: ball.x, y: 0, z: ball.z, intensity: 0.7 });
      }
      break;
    }

    // 2. Gravity along ramp slopes
    if (surf.found) {
      const targetY = surf.y + BALL_RADIUS;
      if (ball.y <= targetY + 0.08) {
        ball.y = targetY;
        ball.vy = 0;
        ball.onGround = true;
      } else {
        ball.vy -= GRAVITY * subDt;
        ball.y += ball.vy * subDt;
        if (ball.y < targetY) {
          ball.y = targetY;
          ball.vy = 0;
          ball.onGround = true;
        }
      }
      // Slope acceleration
      if (surf.slopeX !== 0) {
        ball.vx -= surf.slopeX * GRAVITY * 0.62 * subDt;
      }
      if (surf.slopeZ !== 0) {
        ball.vz -= surf.slopeZ * GRAVITY * 0.62 * subDt;
      }

      // Boost strip acceleration
      if (surf.kind === 'boost' && surf.boostStrength > 0) {
        ball.vx += surf.boostDirX * surf.boostStrength * subDt;
        ball.vz += surf.boostDirZ * surf.boostStrength * subDt;
        const speedNow = Math.hypot(ball.vx, ball.vz);
        if (speedNow > MAX_SHOT_SPEED * 1.15) {
          const k = (MAX_SHOT_SPEED * 1.15) / speedNow;
          ball.vx *= k;
          ball.vz *= k;
        }
        if (!soundCooldownBoost && !isPreview) {
          events.push({ type: 'boost', x: ball.x, y: ball.y, z: ball.z, intensity: 0.7 });
          soundCooldownBoost = true;
        }
      }

      // Conveyor belt continuous drift
      if (surf.kind === 'conveyor' && surf.conveyorSpeed > 0) {
        const targetVx = surf.conveyorDirX * surf.conveyorSpeed;
        const targetVz = surf.conveyorDirZ * surf.conveyorSpeed;
        const pull = 3.2 * subDt;
        ball.vx += (targetVx - ball.vx * 0.25) * pull;
        ball.vz += (targetVz - ball.vz * 0.25) * pull;
      }

      // Surface rolling friction (ice glides far; sand stops rapidly)
      const dragRate =
        surf.kind === 'sand' ? 4.4
        : surf.kind === 'ice' ? 0.24
        : surf.kind === 'wood' ? 0.92
        : surf.kind === 'conveyor' ? 0.68
        : 1.08;
      const damp = Math.exp(-dragRate * subDt);
      ball.vx *= damp;
      ball.vz *= damp;

      // Subtle constant rolling resistance so slow balls stop crisply
      const speed = Math.hypot(ball.vx, ball.vz);
      if (speed > 1e-4) {
        const rollingDecel =
          surf.kind === 'sand' ? 5.2
          : surf.kind === 'ice' ? 0.14
          : surf.kind === 'conveyor' ? 0.22
          : 0.72;
        const nextSpeed = Math.max(0, speed - rollingDecel * subDt);
        const ratio = nextSpeed / speed;
        ball.vx *= ratio;
        ball.vz *= ratio;
      }
    } else {
      // Airborne over edge or flying over pond
      ball.onGround = false;
      ball.vy -= GRAVITY * subDt;
      ball.y += ball.vy * subDt;
    }

    // 2b. Magnetic / vortex force fields (attract gravity wells & repel whirlpools)
    if (hole.forceFields && hole.forceFields.length > 0 && ball.isMoving) {
      for (let i = 0; i < hole.forceFields.length; i++) {
        const f = hole.forceFields[i];
        const yBase = f.yBase ?? 0;
        if (Math.abs((ball.y - BALL_RADIUS) - yBase) > 0.75) continue;
        const dx = f.x - ball.x;
        const dz = f.z - ball.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.12 && dist < f.radius) {
          const falloff = 1 - dist / f.radius;
          const accel = f.strength * (0.35 + falloff * 0.65) * (f.kind === 'attract' ? 1 : -1);
          ball.vx += (dx / dist) * accel * subDt;
          ball.vz += (dz / dist) * accel * subDt;
        }
      }
    }

    // 2c. Spring jump pads (launch ball upward into airborne arc over ponds/hurdles)
    if (hole.jumpPads && hole.jumpPads.length > 0 && (ball.jumpCooldown ?? 0) <= 0 && ball.onGround) {
      for (let i = 0; i < hole.jumpPads.length; i++) {
        const jp = hole.jumpPads[i];
        const yBase = jp.yBase ?? 0;
        if (Math.abs((ball.y - BALL_RADIUS) - yBase) > 0.25) continue;
        if (Math.abs(ball.x - jp.x) <= jp.w / 2 && Math.abs(ball.z - jp.z) <= jp.d / 2) {
          ball.vy = jp.jumpVy;
          ball.onGround = false;
          ball.y = yBase + BALL_RADIUS + 0.12;
          if (jp.boostSpeed && (jp.boostDirX || jp.boostDirZ)) {
            const bl = Math.hypot(jp.boostDirX ?? 0, jp.boostDirZ ?? 0) || 1;
            const bx = (jp.boostDirX ?? 0) / bl;
            const bz = (jp.boostDirZ ?? 0) / bl;
            const fwdSpeed = ball.vx * bx + ball.vz * bz;
            if (fwdSpeed < jp.boostSpeed) {
              ball.vx += bx * (jp.boostSpeed - fwdSpeed);
              ball.vz += bz * (jp.boostSpeed - fwdSpeed);
            }
          }
          ball.jumpCooldown = 0.55;
          if (!isPreview) {
            events.push({ type: 'jump', x: ball.x, y: ball.y, z: ball.z, intensity: 0.9 });
          }
          break;
        }
      }
    }

    // 3. Integrate position
    const dxMove = ball.vx * subDt;
    const dzMove = ball.vz * subDt;
    ball.x += dxMove;
    ball.z += dzMove;
    ball.spinAngleX += dzMove / BALL_RADIUS;
    ball.spinAngleZ -= dxMove / BALL_RADIUS;

    // 4. Walls collision (check vertical overlap with wall height)
    for (let i = 0; i < hole.walls.length; i++) {
      const w = hole.walls[i];
      const yBase = w.yBase ?? 0;
      const height = w.height ?? DEFAULT_WALL_HEIGHT;
      const ballBottom = ball.y - BALL_RADIUS;
      if (ballBottom > yBase + height + 0.08 || ball.y + BALL_RADIUS < yBase - 0.15) continue;

      const res = resolveCircleVsOBB(
        ball,
        w.x,
        w.z,
        w.length * 0.5,
        w.thickness * 0.5,
        w.angle ?? 0,
        w.restitution ?? 0.72,
      );
      if (res.hit && !soundCooldownWall && res.intensity > 0.08 && !isPreview) {
        events.push({ type: 'wall', x: ball.x, y: ball.y, z: ball.z, intensity: res.intensity });
        soundCooldownWall = true;
      }
    }

    // 5. Static bumpers
    for (let i = 0; i < hole.bumpers.length; i++) {
      const b = hole.bumpers[i];
      const yBase = b.yBase ?? 0;
      const h = b.height ?? 0.6;
      if (ball.y - BALL_RADIUS > yBase + h + 0.05 || ball.y + BALL_RADIUS < yBase - 0.1) continue;

      const res = resolveCircleVsCircle(ball, b.x, b.z, b.radius, b.restitution ?? 0.92);
      if (res.hit && !soundCooldownBumper && !isPreview) {
        events.push({ type: 'bumper', x: ball.x, y: ball.y, z: ball.z, intensity: Math.max(0.25, res.intensity) });
        soundCooldownBumper = true;
      }
    }

    // 6. Moving bumpers (skip dynamic deflection in static preview except position at current time)
    if (!isPreview) {
      for (let i = 0; i < hole.movingBumpers.length; i++) {
        const mb = hole.movingBumpers[i];
        const yBase = mb.yBase ?? 0;
        const h = mb.height ?? 0.62;
        if (ball.y - BALL_RADIUS > yBase + h + 0.05 || ball.y + BALL_RADIUS < yBase - 0.1) continue;

        const mbs = getMovingBumperState(mb, t);
        const res =
          mb.shape === 'block'
            ? resolveCircleVsOBB(
                ball,
                mbs.x,
                mbs.z,
                (mb.blockW ?? 1.2) * 0.5,
                (mb.blockD ?? 0.5) * 0.5,
                0,
                mb.restitution ?? 0.92,
                mbs.vx,
                mbs.vz,
              )
            : resolveCircleVsCircle(ball, mbs.x, mbs.z, mb.radius, mb.restitution ?? 0.92, mbs.vx, mbs.vz);

        if (res.hit && !soundCooldownBumper) {
          events.push({ type: 'movingBumper', x: ball.x, y: ball.y, z: ball.z, intensity: Math.max(0.35, res.intensity) });
          soundCooldownBumper = true;
        }
      }

      // 7. Rotating bars & windmill blades
      for (let i = 0; i < hole.rotatingBars.length; i++) {
        const rb = hole.rotatingBars[i];
        const res = resolveBallVsRotatingBar(ball, rb, t);
        if (res.hit && !soundCooldownBlade) {
          events.push({ type: 'blade', x: ball.x, y: ball.y, z: ball.z, intensity: res.intensity });
          soundCooldownBlade = true;
        }
      }
    }

    // 7b. Portal teleportation pads (works in both live play and aim preview)
    if (hole.portals && hole.portals.length > 0 && (ball.portalCooldown ?? 0) <= 0) {
      for (let i = 0; i < hole.portals.length; i++) {
        const p = hole.portals[i];
        const r = p.radius ?? 0.56;
        const dA = Math.hypot(ball.x - p.a.x, ball.z - p.a.z);
        const yOkA = Math.abs((ball.y - BALL_RADIUS) - p.a.y) < 0.35;
        const dB = Math.hypot(ball.x - p.b.x, ball.z - p.b.z);
        const yOkB = Math.abs((ball.y - BALL_RADIUS) - p.b.y) < 0.35;

        let target: { x: number; z: number; y: number } | null = null;
        if (dA < r && yOkA) {
          target = p.b;
        } else if (!p.oneWay && dB < r && yOkB) {
          target = p.a;
        }

        if (target) {
          ball.x = target.x;
          ball.z = target.z;
          ball.y = target.y + BALL_RADIUS;
          ball.vy = 0;
          ball.portalCooldown = 0.7;
          const speedNow = Math.hypot(ball.vx, ball.vz);
          const outSpeed = Math.max(speedNow, p.exitMinSpeed ?? 0);
          if (p.exitDirX !== undefined && p.exitDirZ !== undefined) {
            const len = Math.hypot(p.exitDirX, p.exitDirZ) || 1;
            ball.vx = (p.exitDirX / len) * outSpeed;
            ball.vz = (p.exitDirZ / len) * outSpeed;
          } else if (speedNow > 1e-3 && outSpeed > speedNow) {
            const k = outSpeed / speedNow;
            ball.vx *= k;
            ball.vz *= k;
          }
          if (!isPreview) {
            events.push({ type: 'portal', x: target.x, y: target.y + BALL_RADIUS, z: target.z, intensity: 0.95 });
          }
          break;
        }
      }
    }

    // 8. Cup capture physics
    const cupDx = hole.cup.x - ball.x;
    const cupDz = hole.cup.z - ball.z;
    const cupDist = Math.hypot(cupDx, cupDz);
    const sameLevel = Math.abs((ball.y - BALL_RADIUS) - hole.cup.y) < 0.25;
    const speed = Math.hypot(ball.vx, ball.vz);

    if (sameLevel && cupDist < CUP_RADIUS * 1.45) {
      if (speed < MAX_CUP_CAPTURE_SPEED) {
        // Gentle cup lip gravity pull
        const pull = (1 - cupDist / (CUP_RADIUS * 1.45)) * 18.0;
        if (cupDist > 0.01) {
          ball.vx += (cupDx / cupDist) * pull * subDt;
          ball.vz += (cupDz / cupDist) * pull * subDt;
        }
        if (!isPreview && cupDist < CUP_RADIUS * 0.88 && speed < MAX_CUP_CAPTURE_SPEED * 0.85) {
          ball.sunk = true;
          ball.sinkProgress = 0;
          ball.isMoving = false;
          ball.vx = 0;
          ball.vz = 0;
          ball.x = hole.cup.x;
          ball.z = hole.cup.z;
          sunkNow = true;
          events.push({ type: 'sunk', x: hole.cup.x, y: hole.cup.y, z: hole.cup.z, intensity: 1 });
          break;
        }
      } else if (!isPreview && cupDist < CUP_RADIUS * 0.55) {
        // Fast blast skims over lip with slight deflection
        events.push({ type: 'cupRim', x: hole.cup.x, y: hole.cup.y, z: hole.cup.z, intensity: 0.6 });
      }
    }
  }

  // 9. Rest detection
  if (!ball.sunk && !waterPenalty) {
    const speed = Math.hypot(ball.vx, ball.vz);
    if (speed < REST_SPEED_THRESHOLD && ball.onGround) {
      ball.restTimer += clampedDt;
      if (ball.restTimer >= REST_TIME_REQUIRED) {
        ball.vx = 0;
        ball.vz = 0;
        ball.isMoving = false;
        ball.restTimer = 0;
      }
    } else {
      ball.restTimer = 0;
      ball.isMoving = true;
    }
  }

  return { events, sunkNow, waterPenalty };
}

export interface PreviewPoint {
  x: number;
  y: number;
  z: number;
}

/** Simulates a short deterministic dotted aim path (including bank bounces!) from current ball position. */
export function predictAimPath(
  hole: HoleDef,
  ball: BallState,
  dirX: number,
  dirZ: number,
  powerNormalized: number,
  worldTime: number,
  maxPoints = 14,
): PreviewPoint[] {
  const ghost: BallState = {
    ...ball,
    vx: 0,
    vy: 0,
    vz: 0,
    isMoving: false,
    restTimer: 0,
    sunk: false,
    sinkProgress: 0,
  };
  if (!launchBall(ghost, dirX, dirZ, powerNormalized)) return [];

  const points: PreviewPoint[] = [];
  const stepDt = 0.04;
  const maxSteps = Math.round(maxPoints * (0.9 + powerNormalized * 0.7));

  for (let i = 0; i < maxSteps && points.length < maxPoints; i++) {
    stepBallPhysics(hole, ghost, stepDt, worldTime, true);
    points.push({ x: ghost.x, y: ghost.y, z: ghost.z });
    if (!ghost.isMoving) break;
  }

  return points;
}
