import { RIG, angleOf, computeJoints, dir, solveTwoBone, step } from './rig';
import type { FigurePose } from './types';

const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 6);

/** Upright pose with the pelvis at (100, 100), arms out forward, legs straight. */
const POSE: FigurePose = {
  root: { x: 100, y: 100 },
  torso: 0,
  neck: 0,
  armNear: { upper: 90, lower: 0 },
  armFar: { upper: 180, lower: 180 },
  legNear: { thigh: 180, shin: 180, foot: 90 },
  legFar: { thigh: 90, shin: 180, foot: 90 },
};

describe('dir / angleOf', () => {
  it('maps the angle convention: 0 up, 90 forward, 180 down, -90 back', () => {
    close(dir(0).x, 0);
    close(dir(0).y, -1);
    close(dir(90).x, 1);
    close(dir(90).y, 0);
    close(dir(180).y, 1);
    close(dir(-90).x, -1);
  });

  it('angleOf inverts dir', () => {
    for (const a of [-170, -90, -45, 0, 30, 90, 135, 179]) close(angleOf(dir(a)), a);
  });
});

describe('computeJoints (side view FK)', () => {
  const j = computeJoints(POSE, 'side');

  it('places the torso, shoulders and head along the torso angle', () => {
    expect(j.pelvis).toEqual({ x: 100, y: 100 });
    close(j.neck.x, 100);
    close(j.neck.y, 100 - RIG.torso);
    close(j.shoulderNear.y, 100 - RIG.torso + RIG.shoulderDrop);
    close(j.head.y, j.neck.y - RIG.neck - RIG.headR);
  });

  it('chains arm segments: upper arm forward, forearm up', () => {
    close(j.elbowNear.x, 100 + RIG.upperArm);
    close(j.elbowNear.y, j.shoulderNear.y);
    close(j.handNear.x, 100 + RIG.upperArm);
    close(j.handNear.y, j.shoulderNear.y - RIG.forearm);
  });

  it('chains leg segments: straight leg down, foot forward', () => {
    close(j.ankleNear.y, 100 + RIG.thigh + RIG.shin);
    close(j.toeNear.x, 100 + RIG.foot);
    close(j.footNear.x, 100 + RIG.foot / 2);
    // Far thigh horizontal forward, shin down (seated leg).
    close(j.kneeFar.x, 100 + RIG.thigh);
    close(j.ankleFar.y, 100 + RIG.shin);
  });

  it('places an anchor joint on the root', () => {
    const anchored = computeJoints(
      { ...POSE, anchor: 'ankleNear', root: { x: 50, y: 180 } },
      'side',
    );
    close(anchored.ankleNear.x, 50);
    close(anchored.ankleNear.y, 180);
    close(anchored.pelvis.y, 180 - RIG.thigh - RIG.shin);
  });

  it('mirrors far limbs about the torso axis in front view', () => {
    const f = computeJoints({ ...POSE, armFar: { upper: 90, lower: 90 } }, 'front');
    close(f.shoulderNear.x, 100 + RIG.shoulderHalf);
    close(f.shoulderFar.x, 100 - RIG.shoulderHalf);
    close(f.handFar.x, 100 - RIG.shoulderHalf - RIG.upperArm - RIG.forearm);
    close(f.hipNear.x - f.hipFar.x, 2 * RIG.hipHalf);
  });

  it('solves IK targets so the hand lands on the target', () => {
    const target = { x: 130, y: 90 };
    const k = computeJoints({ ...POSE, armNear: { upper: 0, lower: 0, target, bend: 1 } }, 'side');
    close(k.handNear.x, target.x);
    close(k.handNear.y, target.y);
  });
});

describe('solveTwoBone', () => {
  it('reaches a reachable target with the requested bend', () => {
    const base = { x: 0, y: 0 };
    const target = { x: 0, y: 30 };
    for (const bend of [1, -1] as const) {
      const [a1, a2] = solveTwoBone(base, target, 20, 20, bend);
      const end = step(step(base, a1, 20), a2, 20);
      close(end.x, 0);
      close(end.y, 30);
      // bend -1 puts the joint on the forward (+x) side of a downward limb.
      expect(Math.sign(step(base, a1, 20).x)).toBe(-bend);
    }
  });

  it('points straight at an unreachable target', () => {
    const [a1, a2] = solveTwoBone({ x: 0, y: 0 }, { x: 100, y: 0 }, 20, 20, 1);
    expect(a1).toBeCloseTo(90, 1);
    expect(a2).toBeCloseTo(90, 1);
  });
});
