import { EXERCISE_IDS } from '@/types';
import { ANIMATIONS } from './animations';
import { buildGeometry } from './geometry';
import { keyframeSequence, sampleAnimation } from './interpolate';
import { FLOOR_Y, GROUND_Y, RIG } from './rig';
import type { FigureJoints, JointName } from './types';

/** Joints (centres) may not go more than 2 units below where a body part rests on the floor. */
const MAX_JOINT_Y = FLOOR_Y + 2;

function belowGround(j: FigureJoints): string[] {
  const bad = (Object.keys(j) as JointName[])
    .filter((k) => j[k].y > MAX_JOINT_Y)
    .map((k) => `${k}@${j[k].y.toFixed(1)}`);
  if (j.head.y + RIG.headR > GROUND_Y + 2)
    bad.push(`head-bottom@${(j.head.y + RIG.headR).toFixed(1)}`);
  return bad;
}

describe('ANIMATIONS', () => {
  it('has an animation for every exercise id', () => {
    expect(Object.keys(ANIMATIONS).sort()).toEqual([...EXERCISE_IDS].sort());
  });

  describe.each([...EXERCISE_IDS])('%s', (id) => {
    const anim = ANIMATIONS[id];

    it('has 2–4 keyframes, a positive duration and a valid key pose', () => {
      expect(anim.keyframes.length).toBeGreaterThanOrEqual(2);
      expect(anim.keyframes.length).toBeLessThanOrEqual(4);
      expect(anim.durationMs).toBeGreaterThan(0);
      const holds = keyframeSequence(anim.keyframes.length, anim.loop ?? 'pingpong').reduce(
        (s, i) => s + (anim.keyframes[i]?.holdMs ?? 0),
        0,
      );
      expect(holds).toBeLessThan(anim.durationMs);
      expect(anim.keyframes[anim.keyPose ?? 1]).toBeDefined();
    });

    it('keeps every joint above the ground in every keyframe', () => {
      anim.keyframes.forEach((k, i) => {
        expect({ frame: i, bad: belowGround(buildGeometry(anim, k.pose).joints) }).toEqual({
          frame: i,
          bad: [],
        });
      });
    });

    it('keeps every joint above the ground between keyframes', () => {
      for (let s = 0; s < 40; s++) {
        const t = (anim.durationMs * s) / 40;
        const bad = belowGround(buildGeometry(anim, sampleAnimation(anim, t)).joints);
        expect({ t: Math.round(t), bad }).toEqual({ t: Math.round(t), bad: [] });
      }
    });

    it('stays inside the viewBox', () => {
      for (let s = 0; s < 20; s++) {
        const j = buildGeometry(anim, sampleAnimation(anim, (anim.durationMs * s) / 20)).joints;
        for (const p of Object.values(j)) {
          expect(p.x).toBeGreaterThanOrEqual(0);
          expect(p.x).toBeLessThanOrEqual(200);
          expect(p.y).toBeGreaterThanOrEqual(0);
        }
      }
    });
  });

  it('keeps standing figures upright: head above the pelvis above the feet', () => {
    const standing = [
      'bodyweight-squat',
      'band-overhead-press',
      'band-biceps-curl',
      'face-pull',
    ] as const;
    for (const id of standing) {
      const anim = ANIMATIONS[id];
      const first = anim.keyframes[0];
      if (!first) throw new Error(id);
      const j = buildGeometry(anim, first.pose).joints;
      expect(j.head.y).toBeLessThan(j.neck.y);
      expect(j.neck.y).toBeLessThan(j.pelvis.y);
      expect(j.pelvis.y).toBeLessThan(j.ankleNear.y);
      expect(j.ankleNear.y).toBeCloseTo(FLOOR_Y, 0);
    }
  });
});
