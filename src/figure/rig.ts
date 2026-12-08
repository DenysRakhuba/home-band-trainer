import type {
  ArmPose,
  BodySide,
  FigureJoints,
  FigurePose,
  FigureView,
  JointName,
  LegPose,
  PointRef,
  Vec2,
} from './types';

/** Fixed proportions of the rig, in viewBox units. */
export const RIG = {
  /** Pelvis → neck. */
  torso: 44,
  /** How far below the neck the shoulders sit, along the torso. */
  shoulderDrop: 2,
  /** Neck → head circle edge. */
  neck: 4,
  /** Head circle radius. */
  headR: 10,
  upperArm: 24,
  forearm: 22,
  thigh: 38,
  shin: 36,
  /** Ankle → toe (side view). Front / top views draw half of it (foreshortened). */
  foot: 12,
  /** Half shoulder width (front / top views only). */
  shoulderHalf: 10,
  /** Half hip width (front / top views only). */
  hipHalf: 6,
  /** Stroke width of the body; half of it is the distance from a joint centre to the skin. */
  stroke: 7,
} as const;

/** Top of the drawn ground line (y). Bodies rest on it. */
export const GROUND_Y = 186;
/** Half the body stroke: a joint resting on the floor has its centre this far above `GROUND_Y`. */
export const BODY_RADIUS = RIG.stroke / 2;
/** y of a joint centre resting on the floor. */
export const FLOOR_Y = GROUND_Y - BODY_RADIUS;
/** Standing height of the pelvis above the ankle (straight legs). */
export const LEG_LENGTH = RIG.thigh + RIG.shin;
/** Full arm length (straight). */
export const ARM_LENGTH = RIG.upperArm + RIG.forearm;

const DEG = Math.PI / 180;

/** Unit vector of absolute angle `theta` (degrees, 0 = up, 90 = forward/+x). */
export function dir(theta: number): Vec2 {
  const r = theta * DEG;
  return { x: Math.sin(r), y: -Math.cos(r) };
}

/** Absolute angle (degrees, in (-180, 180]) of vector `v`; inverse of {@link dir}. */
export function angleOf(v: Vec2): number {
  return Math.atan2(v.x, -v.y) / DEG;
}

/** `p + k·dir(theta)`. */
export function step(p: Vec2, theta: number, k: number): Vec2 {
  const d = dir(theta);
  return { x: p.x + d.x * k, y: p.y + d.y * k };
}

/** Distance between two points. */
export function dist(a: Vec2, b: Vec2): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Two-bone inverse kinematics in the plane.
 *
 * @param base - Root joint (shoulder / hip).
 * @param target - Desired end position (hand / ankle); clamped to the reachable ring.
 * @param a - First segment length.
 * @param b - Second segment length.
 * @param bend - Which way the middle joint bulges (see `ArmPose.bend`).
 * @returns Absolute angles of both segments.
 */
export function solveTwoBone(
  base: Vec2,
  target: Vec2,
  a: number,
  b: number,
  bend: 1 | -1,
): [number, number] {
  const raw = dist(base, target);
  const d = Math.min(Math.max(raw, Math.abs(a - b) + 1e-3), a + b - 1e-6);
  const phi = raw < 1e-9 ? 180 : angleOf({ x: target.x - base.x, y: target.y - base.y });
  const cos = (a * a + d * d - b * b) / (2 * a * d);
  const alpha = Math.acos(Math.min(1, Math.max(-1, cos))) / DEG;
  const first = phi + bend * alpha;
  const mid = step(base, first, a);
  const second =
    dist(mid, target) < 1e-9 ? first : angleOf({ x: target.x - mid.x, y: target.y - mid.y });
  return [first, second];
}

/** Resolves a {@link PointRef} against already computed joints. */
export function resolvePoint(ref: PointRef, joints: FigureJoints): Vec2 {
  if (typeof ref === 'string') return joints[ref];
  if ('joint' in ref) {
    const j = joints[ref.joint];
    return { x: j.x + (ref.dx ?? 0), y: j.y + (ref.dy ?? 0) };
  }
  return ref;
}

/** True when the view mirrors the far limbs about the torso axis. */
export function isMirrored(view: FigureView): boolean {
  return view !== 'side';
}

/** Converts between authored and drawn angles of a limb (an involution). */
function toWorld(theta: number, side: BodySide, view: FigureView, torso: number): number {
  return side === 'Far' && isMirrored(view) ? 2 * torso - theta : theta;
}

/** Result of {@link solvePose}. */
export interface SolvedPose {
  /** Joint positions. */
  joints: FigureJoints;
  /**
   * The input pose with IK limbs' angles replaced by the solved (authored-frame) angles and the
   * root expressed as the pelvis position (no anchor).
   */
  resolved: FigurePose;
}

/**
 * Forward kinematics (plus anchor placement and IK) for one pose.
 *
 * Order: torso → all limbs by angle → translate so `anchor` sits on `root` → re-solve limbs that
 * have an IK target (legs first, then arms).
 */
export function solvePose(pose: FigurePose, view: FigureView): SolvedPose {
  const t = pose.torso;
  const mirrored = isMirrored(view);
  const footLen = mirrored ? RIG.foot / 2 : RIG.foot;
  const j: Partial<FigureJoints> = {};
  const pelvis = { x: 0, y: 0 };
  j.pelvis = pelvis;
  j.neck = step(pelvis, t, RIG.torso);
  j.head = step(j.neck, pose.neck, RIG.neck + RIG.headR);
  const shoulderC = step(pelvis, t, RIG.torso - RIG.shoulderDrop);
  const sw = mirrored ? RIG.shoulderHalf : 0;
  const hw = mirrored ? RIG.hipHalf : 0;
  const baseOf = (side: BodySide) => ({
    shoulder: step(shoulderC, side === 'Near' ? t + 90 : t - 90, sw),
    hip: step(pelvis, side === 'Near' ? t + 90 : t - 90, hw),
  });

  const placeArm = (side: BodySide, arm: ArmPose, shoulder: Vec2, up: number, lo: number) => {
    const k = arm.len ?? 1;
    const elbow = step(shoulder, up, RIG.upperArm * k);
    j[`shoulder${side}`] = shoulder;
    j[`elbow${side}`] = elbow;
    j[`hand${side}`] = step(elbow, lo, RIG.forearm * k * (arm.lowerLen ?? 1));
  };
  const placeLeg = (side: BodySide, leg: LegPose, hip: Vec2, th: number, sh: number) => {
    const k = leg.len ?? 1;
    const knee = step(hip, th, RIG.thigh * k);
    const ankle = step(knee, sh, RIG.shin * k * (leg.lowerLen ?? 1));
    const toe = step(ankle, toWorld(leg.foot, side, view, t), footLen);
    j[`hip${side}`] = hip;
    j[`knee${side}`] = knee;
    j[`ankle${side}`] = ankle;
    j[`toe${side}`] = toe;
    j[`foot${side}`] = { x: (ankle.x + toe.x) / 2, y: (ankle.y + toe.y) / 2 };
  };

  const sides: BodySide[] = ['Near', 'Far'];
  for (const side of sides) {
    const arm = pose[`arm${side}`];
    const leg = pose[`leg${side}`];
    const b = baseOf(side);
    placeArm(
      side,
      arm,
      b.shoulder,
      toWorld(arm.upper, side, view, t),
      toWorld(arm.lower, side, view, t),
    );
    placeLeg(side, leg, b.hip, toWorld(leg.thigh, side, view, t), toWorld(leg.shin, side, view, t));
  }

  const joints = j as FigureJoints;
  const anchor = pose.anchor ?? 'pelvis';
  const a = joints[anchor];
  const ox = pose.root.x - a.x;
  const oy = pose.root.y - a.y;
  for (const key of Object.keys(joints) as JointName[]) {
    const p = joints[key];
    joints[key] = { x: p.x + ox, y: p.y + oy };
  }

  const resolved: FigurePose = {
    ...pose,
    anchor: undefined,
    root: joints.pelvis,
    armNear: { ...pose.armNear },
    armFar: { ...pose.armFar },
    legNear: { ...pose.legNear },
    legFar: { ...pose.legFar },
  };

  for (const side of sides) {
    const leg = pose[`leg${side}`];
    if (!leg.target) continue;
    const k = leg.len ?? 1;
    const hip = joints[`hip${side}`];
    const bend = (leg.bend ?? -1) * (side === 'Far' && mirrored ? -1 : 1);
    const [th, sh] = solveTwoBone(
      hip,
      resolvePoint(leg.target, joints),
      RIG.thigh * k,
      RIG.shin * k * (leg.lowerLen ?? 1),
      bend as 1 | -1,
    );
    placeLeg(side, leg, hip, th, sh);
    resolved[`leg${side}`] = {
      ...leg,
      thigh: toWorld(th, side, view, t),
      shin: toWorld(sh, side, view, t),
    };
  }
  for (const side of sides) {
    const arm = pose[`arm${side}`];
    if (!arm.target) continue;
    const k = arm.len ?? 1;
    const shoulder = joints[`shoulder${side}`];
    const bend = (arm.bend ?? -1) * (side === 'Far' && mirrored ? -1 : 1);
    const [up, lo] = solveTwoBone(
      shoulder,
      resolvePoint(arm.target, joints),
      RIG.upperArm * k,
      RIG.forearm * k * (arm.lowerLen ?? 1),
      bend as 1 | -1,
    );
    placeArm(side, arm, shoulder, up, lo);
    resolved[`arm${side}`] = {
      ...arm,
      upper: toWorld(up, side, view, t),
      lower: toWorld(lo, side, view, t),
    };
  }

  return { joints, resolved };
}

/** Joint positions of a pose (see {@link solvePose}). */
export function computeJoints(pose: FigurePose, view: FigureView): FigureJoints {
  return solvePose(pose, view).joints;
}
