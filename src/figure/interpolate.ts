import { solvePose } from './rig';
import type {
  ArmPose,
  Easing,
  FigureAnimation,
  FigurePose,
  FigureView,
  LegPose,
  PointRef,
  Vec2,
} from './types';

/** Linear interpolation of numbers. */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Linear interpolation of points. */
export function lerpVec(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

/** Maps linear progress `t ∈ [0, 1]` through an easing curve. */
export function ease(easing: Easing, t: number): number {
  const c = Math.min(1, Math.max(0, t));
  switch (easing) {
    case 'linear':
      return c;
    case 'easeIn':
      return c * c;
    case 'easeOut':
      return 1 - (1 - c) * (1 - c);
    case 'easeInOut':
      return c < 0.5 ? 2 * c * c : 1 - 2 * (1 - c) * (1 - c);
  }
}

/** Interpolates two IK targets when they are of the same kind, otherwise returns undefined. */
function lerpTarget(
  a: PointRef | undefined,
  b: PointRef | undefined,
  t: number,
): PointRef | undefined {
  if (a === undefined || b === undefined) return undefined;
  if (typeof a === 'string' || typeof b === 'string') return a === b ? a : undefined;
  if ('joint' in a || 'joint' in b) {
    if (!('joint' in a) || !('joint' in b) || a.joint !== b.joint) return undefined;
    return { joint: a.joint, dx: lerp(a.dx ?? 0, b.dx ?? 0, t), dy: lerp(a.dy ?? 0, b.dy ?? 0, t) };
  }
  return lerpVec(a, b, t);
}

function lerpArm(a: ArmPose, b: ArmPose, t: number): ArmPose {
  return {
    upper: lerp(a.upper, b.upper, t),
    lower: lerp(a.lower, b.lower, t),
    len: lerp(a.len ?? 1, b.len ?? 1, t),
    lowerLen: lerp(a.lowerLen ?? 1, b.lowerLen ?? 1, t),
    target: lerpTarget(a.target, b.target, t),
    bend: t < 0.5 ? a.bend : b.bend,
  };
}

function lerpLeg(a: LegPose, b: LegPose, t: number): LegPose {
  return {
    thigh: lerp(a.thigh, b.thigh, t),
    shin: lerp(a.shin, b.shin, t),
    foot: lerp(a.foot, b.foot, t),
    len: lerp(a.len ?? 1, b.len ?? 1, t),
    lowerLen: lerp(a.lowerLen ?? 1, b.lowerLen ?? 1, t),
    target: lerpTarget(a.target, b.target, t),
    bend: t < 0.5 ? a.bend : b.bend,
  };
}

const resolvedCache = new WeakMap<FigurePose, Map<FigureView, FigurePose>>();

/** {@link solvePose}'s `resolved` pose, memoised per keyframe object. */
function resolved(pose: FigurePose, view: FigureView): FigurePose {
  let byView = resolvedCache.get(pose);
  if (!byView) {
    byView = new Map();
    resolvedCache.set(pose, byView);
  }
  let r = byView.get(view);
  if (!r) {
    r = solvePose(pose, view).resolved;
    byView.set(view, r);
  }
  return r;
}

/**
 * Blends two key poses.
 *
 * Angles are blended on the IK-resolved poses; IK targets are blended (and re-solved later) when
 * both poses target the same kind of point; the root is blended directly when both poses use the
 * same anchor joint (keeping e.g. a planted foot still), otherwise via the pelvis positions.
 */
export function lerpPose(a: FigurePose, b: FigurePose, t: number, view: FigureView): FigurePose {
  const ra = resolved(a, view);
  const rb = resolved(b, view);
  const sameAnchor = (a.anchor ?? 'pelvis') === (b.anchor ?? 'pelvis');
  return {
    root: sameAnchor ? lerpVec(a.root, b.root, t) : lerpVec(ra.root, rb.root, t),
    anchor: sameAnchor ? a.anchor : undefined,
    torso: lerp(a.torso, b.torso, t),
    neck: lerp(a.neck, b.neck, t),
    spine: lerp(a.spine ?? 0, b.spine ?? 0, t),
    armNear: lerpArm(ra.armNear, rb.armNear, t),
    armFar: lerpArm(ra.armFar, rb.armFar, t),
    legNear: lerpLeg(ra.legNear, rb.legNear, t),
    legFar: lerpLeg(ra.legFar, rb.legFar, t),
  };
}

/** Order in which keyframe indices are visited during one loop (the last one returns to the first). */
export function keyframeSequence(count: number, loop: FigureAnimation['loop']): number[] {
  const forward = Array.from({ length: count }, (_, i) => i);
  if (loop === 'cycle' || count < 3) return forward;
  return [...forward, ...forward.slice(1, -1).reverse()];
}

/**
 * Pose of an animation at `timeMs` (any value; the loop repeats every `durationMs`).
 * Each visited keyframe holds for its `holdMs`; the remaining time is split evenly between the
 * transitions.
 */
export function sampleAnimation(anim: FigureAnimation, timeMs: number): FigurePose {
  const frames = anim.keyframes;
  const seq = keyframeSequence(frames.length, anim.loop ?? 'pingpong');
  const first = frames[0];
  if (!first) throw new Error('Animation has no keyframes');
  if (seq.length < 2) return first.pose;
  const holds = seq.map((i) => frames[i]?.holdMs ?? 0);
  const totalHold = holds.reduce((s, h) => s + h, 0);
  const move = Math.max(1, (anim.durationMs - totalHold) / seq.length);
  const cycle = totalHold + move * seq.length;
  let t = ((timeMs % cycle) + cycle) % cycle;
  for (let s = 0; s < seq.length; s++) {
    const from = frames[seq[s] ?? 0] ?? first;
    const to = frames[seq[(s + 1) % seq.length] ?? 0] ?? first;
    const hold = holds[s] ?? 0;
    if (t < hold) return from.pose;
    t -= hold;
    if (t < move)
      return lerpPose(from.pose, to.pose, ease(anim.easing ?? 'easeInOut', t / move), anim.view);
    t -= move;
  }
  return first.pose;
}

/** The pose shown when not animating (`keyPose`, default keyframe 1). */
export function staticPose(anim: FigureAnimation): FigurePose {
  const frame = anim.keyframes[anim.keyPose ?? 1] ?? anim.keyframes[0];
  if (!frame) throw new Error('Animation has no keyframes');
  return frame.pose;
}
