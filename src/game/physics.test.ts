import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from './courses';
import {
  createBallAtTee,
  getMovingBumperState,
  launchBall,
  predictAimPath,
  sampleSurfaceAt,
  stepBallPhysics,
} from './physics';
import {
  computeScoreTotals,
  createInitialScorecard,
  formatRelativePar,
  getStrokeLabel,
} from './scoring';
import { BALL_RADIUS } from './types';

test('all 50 courses have valid structure, grounded tee & cup, and positive par', () => {
  assert.equal(COURSES.length, 50);
  const seenNames = new Set<string>();
  COURSES.forEach((hole, idx) => {
    assert.equal(hole.id, idx + 1, `Expected sequential id ${idx + 1}`);
    assert.ok(!seenNames.has(hole.name), `Duplicate hole name: ${hole.name}`);
    seenNames.add(hole.name);
    assert.ok(hole.par >= 2 && hole.par <= 5, `Hole ${hole.id} par should be 2..5`);
    const teeSurf = sampleSurfaceAt(hole, hole.tee.x, hole.tee.z, hole.tee.y);
    assert.equal(teeSurf.found, true, `Hole ${hole.id} tee must sit on a solid surface`);
    assert.ok(Math.abs(teeSurf.y - hole.tee.y) < 0.05, `Hole ${hole.id} tee Y mismatch`);

    const cupSurf = sampleSurfaceAt(hole, hole.cup.x, hole.cup.z, hole.cup.y);
    assert.equal(cupSurf.found, true, `Hole ${hole.id} cup must sit on a solid surface`);
    assert.ok(Math.abs(cupSurf.y - hole.cup.y) < 0.05, `Hole ${hole.id} cup Y mismatch`);

    if (hole.portals) {
      for (const p of hole.portals) {
        const sA = sampleSurfaceAt(hole, p.a.x, p.a.z, p.a.y);
        const sB = sampleSurfaceAt(hole, p.b.x, p.b.z, p.b.y);
        assert.equal(sA.found, true, `Hole ${hole.id} portal ${p.id} A must be grounded`);
        assert.equal(sB.found, true, `Hole ${hole.id} portal ${p.id} B must be grounded`);
      }
    }
    if (hole.jumpPads) {
      for (const jp of hole.jumpPads) {
        const s = sampleSurfaceAt(hole, jp.x, jp.z, jp.yBase ?? 0);
        assert.equal(s.found, true, `Hole ${hole.id} jump pad must be grounded`);
      }
    }
  });
});

test('all ramps connect seamlessly to adjacent deck heights (Z and X axes)', () => {
  for (const hole of COURSES) {
    for (const r of hole.ramps) {
      if (r.axis === 'z') {
        const sNear = sampleSurfaceAt(hole, r.x, r.z + r.d / 2, r.yStart);
        const sFar = sampleSurfaceAt(hole, r.x, r.z - r.d / 2, r.yEnd);
        assert.equal(sNear.found, true, `Hole ${hole.id} ramp near edge grounded`);
        assert.equal(sFar.found, true, `Hole ${hole.id} ramp far edge grounded`);
        assert.ok(Math.abs(sNear.y - r.yStart) < 0.03, `Hole ${hole.id} ramp near height mismatch`);
        assert.ok(Math.abs(sFar.y - r.yEnd) < 0.03, `Hole ${hole.id} ramp far height mismatch`);
        const mid = sampleSurfaceAt(hole, r.x, r.z, Math.max(r.yStart, r.yEnd));
        const expectedMid = (r.yStart + r.yEnd) / 2;
        assert.ok(Math.abs(mid.y - expectedMid) < 0.02, `Hole ${hole.id} ramp midpoint height`);
      } else {
        const sWest = sampleSurfaceAt(hole, r.x - r.w / 2, r.z, r.yStart);
        const sEast = sampleSurfaceAt(hole, r.x + r.w / 2, r.z, r.yEnd);
        assert.equal(sWest.found, true, `Hole ${hole.id} X-ramp west edge grounded`);
        assert.equal(sEast.found, true, `Hole ${hole.id} X-ramp east edge grounded`);
        assert.ok(Math.abs(sWest.y - r.yStart) < 0.03, `Hole ${hole.id} X-ramp west height mismatch`);
        assert.ok(Math.abs(sEast.y - r.yEnd) < 0.03, `Hole ${hole.id} X-ramp east height mismatch`);
        const mid = sampleSurfaceAt(hole, r.x, r.z, Math.max(r.yStart, r.yEnd));
        const expectedMid = (r.yStart + r.yEnd) / 2;
        assert.ok(Math.abs(mid.y - expectedMid) < 0.02, `Hole ${hole.id} X-ramp midpoint height`);
      }
    }
  }
});

test('straight putt on Hole 1 clears the moving bumper and sinks when timed right', () => {
  const hole = COURSES[0];
  let sunk = false;
  for (let pIdx = 0; pIdx < 8 && !sunk; pIdx++) {
    const startTime = (pIdx / 8) * ((Math.PI * 2) / hole.movingBumpers[0].speed);
    for (const power of [0.68, 0.72, 0.76, 0.8]) {
      const ball = createBallAtTee(hole);
      assert.equal(launchBall(ball, 0, -1, power), true);
      for (let i = 0; i < 420; i++) {
        const res = stepBallPhysics(hole, ball, 1 / 60, startTime + i / 60);
        if (res.sunkNow) {
          sunk = true;
          break;
        }
        if (!ball.isMoving) break;
      }
      if (sunk) break;
    }
  }
  assert.equal(sunk, true, 'Hole 1 must have a fair timing window for a straight Hole in One');
});

test('moving bumper oscillates and deflects a colliding ball', () => {
  const hole = COURSES[0];
  const mb = hole.movingBumpers[0];
  const s0 = getMovingBumperState(mb, 0);
  const s1 = getMovingBumperState(mb, 1.0);
  assert.notEqual(Math.round(s0.x * 100), Math.round(s1.x * 100));

  const ball = createBallAtTee(hole);
  ball.x = mb.x;
  ball.z = mb.z + mb.radius + BALL_RADIUS + 0.12;
  ball.vx = 0;
  ball.vz = -8;
  ball.isMoving = true;

  const res = stepBallPhysics(hole, ball, 0.04, 0);
  const bumperHit = res.events.some((e) => e.type === 'movingBumper');
  assert.equal(bumperHit, true, 'Expected moving bumper collision event');
  assert.ok(ball.vz > 0, 'Ball should rebound back along +Z after hitting bumper');
});

test('sand slows ball more than turf, and ice glides further than turf', () => {
  const hole2 = COURSES[1];
  const turfBall = createBallAtTee(hole2);
  turfBall.x = 0;
  turfBall.z = 5.0;
  launchBall(turfBall, 0, -1, 0.5);

  const sandBall = createBallAtTee(hole2);
  sandBall.x = -2.6;
  sandBall.z = -2.0;
  launchBall(sandBall, 0, -1, 0.5);

  const hole31 = COURSES[30]; // Frost Pond ice rink
  const iceBall = createBallAtTee(hole31);
  iceBall.x = -1.5;
  iceBall.z = 2.0;
  launchBall(iceBall, 0, -1, 0.5);

  stepBallPhysics(hole2, turfBall, 0.05, 0);
  stepBallPhysics(hole2, sandBall, 0.05, 0);
  stepBallPhysics(hole31, iceBall, 0.05, 0);
  assert.ok(Math.abs(sandBall.vz) < Math.abs(turfBall.vz), 'Sand should decelerate faster than turf');
  assert.ok(Math.abs(iceBall.vz) > Math.abs(turfBall.vz), 'Ice should preserve more speed than turf');
});

test('conveyor belt drifts ball steadily along its direction', () => {
  const hole33 = COURSES[32]; // Crosswind Belt
  const ball = createBallAtTee(hole33);
  ball.x = 0;
  ball.z = 3.1; // South belt pushing +X
  ball.isMoving = true;
  ball.vx = 0;
  ball.vz = -1.0;

  stepBallPhysics(hole33, ball, 0.05, 0);
  assert.ok(ball.vx > 0.2, 'South conveyor belt should push ball toward +X');
});

test('portal teleports ball to exit pad and enforces cooldown', () => {
  const hole32 = COURSES[31]; // Twin Portals
  const portal = hole32.portals![0];
  const ball = createBallAtTee(hole32);
  ball.x = portal.a.x;
  ball.z = portal.a.z;
  ball.y = portal.a.y + BALL_RADIUS;
  ball.vx = 0;
  ball.vz = -6;
  ball.isMoving = true;

  const res = stepBallPhysics(hole32, ball, 0.02, 0);
  assert.ok(res.events.some((e) => e.type === 'portal'), 'Expected portal event');
  assert.ok(Math.hypot(ball.x - portal.b.x, ball.z - portal.b.z) < 0.5, 'Ball should emerge near portal B');
  assert.ok((ball.portalCooldown ?? 0) > 0, 'Portal cooldown should be active after warp');
});

test('jump pad launches ball airborne over water moat on Hole 34', () => {
  const hole34 = COURSES[33]; // Spring Leap
  const jp = hole34.jumpPads![0];
  const ball = createBallAtTee(hole34);
  ball.x = jp.x;
  ball.z = jp.z;
  ball.y = BALL_RADIUS;
  ball.vx = 0;
  ball.vz = -6;
  ball.isMoving = true;

  const res1 = stepBallPhysics(hole34, ball, 0.02, 0);
  assert.ok(res1.events.some((e) => e.type === 'jump'), 'Expected jump event');
  assert.ok(ball.vy > 4, 'Jump pad should grant strong upward velocity');

  let waterHit = false;
  for (let i = 0; i < 40; i++) {
    const step = stepBallPhysics(hole34, ball, 1 / 60, i / 60);
    if (step.waterPenalty) waterHit = true;
  }
  assert.equal(waterHit, false, 'Jumping ball should fly cleanly over the moat without water penalty');
});

test('force fields attract and repel moving balls', () => {
  const hole35 = COURSES[34]; // Gravity Well (attract at x=0.2, z=-0.3)
  const attBall = createBallAtTee(hole35);
  attBall.x = -1.2;
  attBall.z = -0.3;
  attBall.vx = 0;
  attBall.vz = -2;
  attBall.isMoving = true;
  stepBallPhysics(hole35, attBall, 0.05, 0);
  assert.ok(attBall.vx > 0.1, 'Attract force field should curve ball toward center (+X)');

  const hole36 = COURSES[35]; // Vortex Alley (repel at x=-1.4, z=2.0)
  const repBall = createBallAtTee(hole36);
  repBall.x = -0.6;
  repBall.z = 2.0;
  repBall.vx = 0;
  repBall.vz = -2;
  repBall.isMoving = true;
  stepBallPhysics(hole36, repBall, 0.05, 0);
  assert.ok(repBall.vx > 0.1, 'Repel force field should push ball away from center (+X)');
});

test('aim preview returns bounded trajectory along shot direction', () => {
  const hole = COURSES[0];
  const ball = createBallAtTee(hole);
  const pts = predictAimPath(hole, ball, 0, -1, 0.6, 0, 12);
  assert.ok(pts.length >= 6);
  assert.ok(pts[pts.length - 1].z < ball.z, 'Aim preview should move down fairway (-Z)');
});

test('water hazard on Hole 5 resets ball to safe spot with penalty flag', () => {
  const hole = COURSES[4]; // Twin Bridges
  const ball = createBallAtTee(hole);
  ball.safeX = 0;
  ball.safeY = BALL_RADIUS;
  ball.safeZ = 7.3;
  ball.x = 0;
  ball.z = 1.6;
  ball.isMoving = true;
  ball.vx = 0;
  ball.vz = -1;

  const res = stepBallPhysics(hole, ball, 0.02, 0);
  assert.equal(res.waterPenalty, true);
  assert.equal(ball.x, ball.safeX);
  assert.equal(ball.z, ball.safeZ);
  assert.equal(ball.isMoving, false);
});

test('scoring helpers return accurate Turkish golf labels and totals', () => {
  assert.equal(getStrokeLabel(1, 3), 'Tek Vuruşta!');
  assert.equal(getStrokeLabel(2, 4), 'Eagle!');
  assert.equal(getStrokeLabel(2, 3), 'Birdie!');
  assert.equal(getStrokeLabel(3, 3), 'Par');
  assert.equal(getStrokeLabel(4, 3), 'Bogey');
  assert.equal(getStrokeLabel(5, 3), 'Double Bogey');
  assert.equal(formatRelativePar(0), 'E');
  assert.equal(formatRelativePar(-2), '-2');
  assert.equal(formatRelativePar(3), '+3');

  const card = createInitialScorecard(COURSES);
  card[0].strokes = 1; // par 2 -> -1
  card[1].strokes = 3; // par 3 -> 0
  const totals = computeScoreTotals(card);
  assert.equal(totals.totalStrokes, 4);
  assert.equal(totals.totalParPlayed, 5);
  assert.equal(totals.relativePar, -1);
  assert.equal(totals.holesInOne, 1);
  assert.equal(totals.birdiesOrBetter, 1);
  const expectedPar = COURSES.reduce((sum, h) => sum + h.par, 0);
  assert.equal(totals.totalCoursePar, expectedPar);
});
