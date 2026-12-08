import { FLOOR_Y, LEG_LENGTH, RIG, dist, solvePose, solveTwoBone, step } from './rig';
import type { ArmPose, BodySide, FigureKeyframe, FigurePose, LegPose } from './types';

/**
 * Partial pose used to derive a pose from a base. `arms` / `legs` patch both sides at once and
 * are applied before the per-side patches.
 */
export type PosePatch = Partial<Omit<FigurePose, 'armNear' | 'armFar' | 'legNear' | 'legFar'>> & {
  /** Patch for both arms. */
  arms?: Partial<ArmPose>;
  /** Patch for both legs. */
  legs?: Partial<LegPose>;
  /** Patch for the near arm. */
  armNear?: Partial<ArmPose>;
  /** Patch for the far arm. */
  armFar?: Partial<ArmPose>;
  /** Patch for the near leg. */
  legNear?: Partial<LegPose>;
  /** Patch for the far leg. */
  legFar?: Partial<LegPose>;
};

/** Returns `base` with `patch` applied (limbs are merged field by field). */
export function pose(base: FigurePose, patch: PosePatch): FigurePose {
  const { arms, legs, armNear, armFar, legNear, legFar, ...rest } = patch;
  return {
    ...base,
    ...rest,
    armNear: { ...base.armNear, ...arms, ...armNear },
    armFar: { ...base.armFar, ...arms, ...armFar },
    legNear: { ...base.legNear, ...legs, ...legNear },
    legFar: { ...base.legFar, ...legs, ...legFar },
  };
}

/** Wraps a pose into a keyframe with an optional hold. */
export function kf(p: FigurePose, holdMs?: number): FigureKeyframe {
  return holdMs ? { pose: p, holdMs } : { pose: p };
}

/** A straight arm pointing at `theta`. */
export function straightArm(theta: number, len?: number): ArmPose {
  return len === undefined ? { upper: theta, lower: theta } : { upper: theta, lower: theta, len };
}

/**
 * Arm angles given relative to the torso (as if the torso were upright), turned by `torso`.
 * E.g. `relArm(60, 200, 150)` = hands on hips while hinged 60° forward.
 */
export function relArm(torso: number, upper: number, lower: number): ArmPose {
  return { upper: upper + torso, lower: lower + torso };
}

/**
 * Authored angle of a far limb in `front` / `top` views that should be *drawn* at `drawn`
 * (far limbs are mirrored about the torso axis `torso`).
 */
export function farAngle(torso: number, drawn: number): number {
  return 2 * torso - drawn;
}

/**
 * Re-expresses a side-view pose with the pelvis as root and both legs solved by IK onto their
 * current ankle positions (knee side preserved). Interpolating between such poses keeps planted
 * feet on the floor instead of swinging them through it.
 */
export function plantFeet(p: FigurePose): FigurePose {
  const { joints, resolved } = solvePose(p, 'side');
  const leg = (side: BodySide): LegPose => {
    const hip = joints[`hip${side}`];
    const ankle = joints[`ankle${side}`];
    const knee = joints[`knee${side}`];
    const kneeFor = (bend: 1 | -1) =>
      step(hip, solveTwoBone(hip, ankle, RIG.thigh, RIG.shin, bend)[0], RIG.thigh);
    const bend = dist(kneeFor(1), knee) < dist(kneeFor(-1), knee) ? 1 : -1;
    return { ...resolved[`leg${side}`], target: ankle, bend };
  };
  return { ...resolved, root: joints.pelvis, legNear: leg('Near'), legFar: leg('Far') };
}

/** Standing x of the near ankle in side view. */
export const STAND_X = 100;

/** Upright standing pose, side view, near ankle planted at `STAND_X`. */
export const STAND: FigurePose = {
  root: { x: STAND_X, y: FLOOR_Y },
  anchor: 'ankleNear',
  torso: 0,
  neck: 0,
  armNear: { upper: 180, lower: 175 },
  armFar: { upper: 182, lower: 177 },
  legNear: { thigh: 180, shin: 180, foot: 90 },
  legFar: { thigh: 180, shin: 180, foot: 90 },
};

/** Leg spread of the front-view stance, degrees from vertical. */
const FRONT_SPREAD = 6;

/** Upright standing pose, front view, feet hip-width apart, pelvis centred at x = 100. */
export const FRONT_STAND: FigurePose = {
  root: { x: 100, y: FLOOR_Y - LEG_LENGTH * Math.cos((FRONT_SPREAD * Math.PI) / 180) },
  torso: 0,
  neck: 0,
  armNear: { upper: 172, lower: 175 },
  armFar: { upper: 172, lower: 175 },
  legNear: { thigh: 180 - FRONT_SPREAD, shin: 180 - FRONT_SPREAD, foot: 90 },
  legFar: { thigh: 180 - FRONT_SPREAD, shin: 180 - FRONT_SPREAD, foot: 90 },
};

/** Lying on the back (side view), head to the left, legs straight on the floor. */
export const SUPINE: FigurePose = {
  root: { x: 110, y: FLOOR_Y - 3 },
  torso: -90,
  neck: -73,
  armNear: { upper: 90, lower: 90 },
  armFar: { upper: 92, lower: 92 },
  legNear: { thigh: 90, shin: 90, foot: 0 },
  legFar: { thigh: 90, shin: 90, foot: 0 },
};

/** y of the pelvis on all fours (knees on the floor, thighs vertical). */
const QUAD_HIP_Y = FLOOR_Y - 39;

/** On hands and knees (side view), facing right, hands planted under the shoulders. */
export const QUADRUPED: FigurePose = {
  root: { x: 80, y: QUAD_HIP_Y },
  torso: 80,
  neck: 92,
  armNear: { upper: 180, lower: 180, target: { x: 122, y: FLOOR_Y }, bend: 1 },
  armFar: { upper: 180, lower: 180, target: { x: 120, y: FLOOR_Y }, bend: 1 },
  legNear: { thigh: 180, shin: 270, foot: 270 },
  legFar: { thigh: 181, shin: 270, foot: 270 },
};
