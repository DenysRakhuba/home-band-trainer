import {
  ease,
  keyframeSequence,
  lerp,
  lerpPose,
  lerpVec,
  sampleAnimation,
  staticPose,
} from './interpolate';
import { computeJoints } from './rig';
import type { FigureAnimation, FigurePose } from './types';

const A: FigurePose = {
  root: { x: 100, y: 100 },
  torso: 0,
  neck: 0,
  armNear: { upper: 180, lower: 180 },
  armFar: { upper: 180, lower: 180 },
  legNear: { thigh: 180, shin: 180, foot: 90 },
  legFar: { thigh: 180, shin: 180, foot: 90 },
};
const B: FigurePose = {
  ...A,
  root: { x: 120, y: 80 },
  torso: 40,
  armNear: { upper: 0, lower: 20 },
};

describe('lerp helpers', () => {
  it('interpolates numbers and points', () => {
    expect(lerp(10, 20, 0.25)).toBe(12.5);
    expect(lerpVec({ x: 0, y: 10 }, { x: 10, y: 0 }, 0.5)).toEqual({ x: 5, y: 5 });
  });

  it('eases with fixed endpoints and symmetric easeInOut', () => {
    for (const e of ['linear', 'easeIn', 'easeOut', 'easeInOut'] as const) {
      expect(ease(e, 0)).toBe(0);
      expect(ease(e, 1)).toBe(1);
    }
    expect(ease('easeInOut', 0.5)).toBeCloseTo(0.5);
    expect(ease('easeIn', 0.5)).toBeLessThan(0.5);
    expect(ease('easeOut', 0.5)).toBeGreaterThan(0.5);
    expect(ease('linear', 2)).toBe(1);
  });
});

describe('lerpPose', () => {
  it('returns the endpoints at t = 0 and 1 and blends angles in between', () => {
    const mid = lerpPose(A, B, 0.5, 'side');
    expect(mid.torso).toBe(20);
    expect(mid.root).toEqual({ x: 110, y: 90 });
    expect(mid.armNear.upper).toBe(90);
    expect(mid.armNear.lower).toBe(100);
    expect(lerpPose(A, B, 0, 'side').torso).toBe(0);
    expect(lerpPose(A, B, 1, 'side').torso).toBe(40);
  });

  it('keeps a shared anchor joint fixed while angles change', () => {
    const a: FigurePose = { ...A, anchor: 'ankleNear', root: { x: 90, y: 180 } };
    const b: FigurePose = { ...a, legNear: { thigh: 100, shin: 210, foot: 90 } };
    for (const t of [0.25, 0.5, 0.75]) {
      const j = computeJoints(lerpPose(a, b, t, 'side'), 'side');
      expect(j.ankleNear.x).toBeCloseTo(90);
      expect(j.ankleNear.y).toBeCloseTo(180);
    }
  });

  it('blends IK targets so a planted hand stays planted', () => {
    const target = { x: 130, y: 80 };
    const a: FigurePose = { ...A, armNear: { upper: 180, lower: 180, target, bend: 1 } };
    const b: FigurePose = { ...a, root: { x: 110, y: 95 }, torso: 20 };
    const j = computeJoints(lerpPose(a, b, 0.5, 'side'), 'side');
    expect(j.handNear.x).toBeCloseTo(130);
    expect(j.handNear.y).toBeCloseTo(80);
  });
});

describe('sampleAnimation', () => {
  const anim: FigureAnimation = {
    view: 'side',
    durationMs: 2000,
    easing: 'linear',
    keyframes: [
      { pose: A, holdMs: 200 },
      { pose: B, holdMs: 200 },
    ],
  };

  it('visits keyframes in ping-pong order and holds on them', () => {
    expect(keyframeSequence(3, 'pingpong')).toEqual([0, 1, 2, 1]);
    expect(keyframeSequence(4, 'cycle')).toEqual([0, 1, 2, 3]);
    expect(sampleAnimation(anim, 100)).toBe(A);
    // Transitions take (2000 − 400) / 2 = 800 ms each.
    expect(sampleAnimation(anim, 200 + 400).torso).toBeCloseTo(20);
    expect(sampleAnimation(anim, 1100)).toBe(B);
    expect(sampleAnimation(anim, 1200 + 400).torso).toBeCloseTo(20);
  });

  it('loops every durationMs, also for negative times', () => {
    expect(sampleAnimation(anim, 2100)).toBe(A);
    expect(sampleAnimation(anim, -900)).toBe(B);
  });

  it('uses keyPose (default 1) as the static pose', () => {
    expect(staticPose(anim)).toBe(B);
    expect(staticPose({ ...anim, keyPose: 0 })).toBe(A);
  });
});
