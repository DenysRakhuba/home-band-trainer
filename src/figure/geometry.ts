import { RIG, dir, resolvePoint, solvePose } from './rig';
import type { FigureAnimation, FigureJoints, FigurePose, Vec2 } from './types';

/** Everything that changes between frames, ready to be written into SVG attributes. */
export interface FigureGeometry {
  /** `d` of the far arm. */
  armFar: string;
  /** `d` of the far leg. */
  legFar: string;
  /** `d` of the torso (quadratic curve). */
  torso: string;
  /** `d` of the near leg. */
  legNear: string;
  /** `d` of the near arm. */
  armNear: string;
  /** Head centre. */
  head: Vec2;
  /** `d` of every band, in `FigureAnimation.bands` order. */
  bands: string[];
  /** Bar position, if the animation has a bar. */
  bar: Vec2 | null;
  /** The joints, for tests and debugging. */
  joints: FigureJoints;
}

/** Formats a coordinate compactly. */
function n(v: number): string {
  return (Math.round(v * 10) / 10).toString();
}

/** `M a L b L c …` through points. */
export function polyline(points: readonly Vec2[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${n(p.x)} ${n(p.y)}`).join(' ');
}

/** Builds the drawable geometry of `pose` within `anim` (view, bands, bar). */
export function buildGeometry(anim: FigureAnimation, pose: FigurePose): FigureGeometry {
  const j = solvePose(pose, anim.view).joints;
  const mid = { x: (j.pelvis.x + j.neck.x) / 2, y: (j.pelvis.y + j.neck.y) / 2 };
  const bulge = dir(pose.torso - 90);
  const k = (pose.spine ?? 0) * 2; // control point offset ≈ 2× the visual bulge
  const ctrl = { x: mid.x + bulge.x * k, y: mid.y + bulge.y * k };
  const shoulderC = {
    x: (j.shoulderNear.x + j.shoulderFar.x) / 2,
    y: (j.shoulderNear.y + j.shoulderFar.y) / 2,
  };
  const torsoD =
    anim.view === 'side'
      ? `M${n(j.pelvis.x)} ${n(j.pelvis.y)} Q${n(ctrl.x)} ${n(ctrl.y)} ${n(j.neck.x)} ${n(j.neck.y)}`
      : `${polyline([j.hipNear, j.hipFar])} M${n(j.pelvis.x)} ${n(j.pelvis.y)} Q${n(ctrl.x)} ${n(ctrl.y)} ${n(j.neck.x)} ${n(j.neck.y)} ${polyline([j.shoulderNear, shoulderC, j.shoulderFar])}`;
  return {
    armFar: polyline([j.shoulderFar, j.elbowFar, j.handFar]),
    legFar: polyline([j.hipFar, j.kneeFar, j.ankleFar, j.toeFar]),
    torso: torsoD,
    legNear: polyline([j.hipNear, j.kneeNear, j.ankleNear, j.toeNear]),
    armNear: polyline([j.shoulderNear, j.elbowNear, j.handNear]),
    head: j.head,
    bands: (anim.bands ?? []).map((b) => polyline(b.points.map((p) => resolvePoint(p, j)))),
    bar: anim.bar ? resolvePoint(anim.bar.at, j) : null,
    joints: j,
  };
}

/** Head radius re-exported for the renderer. */
export const HEAD_R = RIG.headR;
