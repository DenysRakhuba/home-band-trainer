/**
 * Types of the parametric stick-figure rig and its animations.
 *
 * Angle convention (used everywhere in this module): degrees, **absolute** (world) direction of a
 * segment, measured from "straight up": `0` = up, `90` = forward (the way the figure faces, +x on
 * screen), `180` = down, `270` / `-90` = backward. The unit direction of angle `θ` is
 * `(sin θ, −cos θ)` in SVG coordinates (y grows downwards). Angles are interpolated linearly as
 * plain numbers, so the author controls the rotation direction (e.g. `180 → 270` vs `180 → -90`).
 */

/** A point / vector in viewBox units (viewBox is `0 0 200 200`, y grows downwards). */
export interface Vec2 {
  /** Horizontal coordinate. */
  x: number;
  /** Vertical coordinate (down is positive). */
  y: number;
}

/**
 * Camera used to draw an animation.
 * - `side` — sagittal plane on screen; the figure faces right; far limbs are drawn faded.
 * - `front` — the figure faces the viewer (or lies on its side, seen from its front); far limbs are
 *   mirrored about the torso axis, both sides drawn equally.
 * - `top` — like `front`, but seen from above a figure lying on the floor (no ground line).
 */
export type FigureView = 'side' | 'front' | 'top';

/** Which side of the body a limb belongs to: `Near` is closer to the camera (side view). */
export type BodySide = 'Near' | 'Far';

/** Joints of one side of the body. */
type SidedJoint = 'shoulder' | 'elbow' | 'hand' | 'hip' | 'knee' | 'ankle' | 'toe' | 'foot';

/**
 * Every named point of the rig. `foot*` is the middle of the foot (handy for bands under the feet);
 * `head` is the centre of the head circle.
 */
export type JointName = 'pelvis' | 'neck' | 'head' | `${SidedJoint}${BodySide}`;

/** Positions of all joints for one frame. */
export type FigureJoints = Record<JointName, Vec2>;

/**
 * A point used by bands, the bar and IK targets:
 * a joint, a joint plus an offset in world units, or a fixed world point (e.g. a door anchor).
 */
export type PointRef = JointName | { joint: JointName; dx?: number; dy?: number } | Vec2;

/** Two-bone limb shared shape: optional foreshortening and inverse-kinematics target. */
interface LimbBase {
  /**
   * Projected length factor (0..1] for limbs pointing towards / away from the camera.
   * Default `1`.
   */
  len?: number;
  /** Extra projected length factor for the second segment only (forearm / shin). Default `1`. */
  lowerLen?: number;
  /**
   * Inverse-kinematics target for the end of the limb (hand / ankle). When set, the two segment
   * angles are solved every frame so the end stays on the target (e.g. hands planted on the floor).
   * Targets may reference torso joints or joints of limbs without a target (legs are solved before
   * arms). A limb with a target must not be the pose's `anchor` chain.
   */
  target?: PointRef;
  /**
   * Side the middle joint (elbow / knee) bulges to when solving IK: `1` rotates the first segment
   * by a positive angle from the base→target line, `-1` by a negative one. Default `-1`.
   */
  bend?: 1 | -1;
}

/** Arm angles (absolute, see module docs). */
export interface ArmPose extends LimbBase {
  /** Upper arm direction (shoulder → elbow). */
  upper: number;
  /** Forearm direction (elbow → hand). */
  lower: number;
}

/** Leg angles (absolute, see module docs). */
export interface LegPose extends LimbBase {
  /** Thigh direction (hip → knee). */
  thigh: number;
  /** Shin direction (knee → ankle). */
  shin: number;
  /** Foot direction (ankle → toe); `90` is flat, toes forward. */
  foot: number;
}

/**
 * One key pose of the rig (forward kinematics input).
 *
 * In `front` / `top` views the far limbs are authored in the same frame as the near ones and
 * mirrored about the torso axis when drawn, so a symmetric pose has identical near/far values.
 */
export interface FigurePose {
  /** Where `anchor` (default the pelvis) is placed. */
  root: Vec2;
  /**
   * Joint placed at `root`; everything else follows by forward kinematics. Anchoring a planted
   * foot keeps it still while angles interpolate. Default `pelvis`.
   */
  anchor?: JointName;
  /** Torso direction (pelvis → neck); `0` = upright. */
  torso: number;
  /** Neck direction (neck → head centre). */
  neck: number;
  /** Spine curvature drawn on the torso: positive rounds the back, negative arches it. Default 0. */
  spine?: number;
  /** Near (camera-side) arm. */
  armNear: ArmPose;
  /** Far arm. */
  armFar: ArmPose;
  /** Near leg. */
  legNear: LegPose;
  /** Far leg. */
  legFar: LegPose;
}

/** A key pose plus how long to rest on it. */
export interface FigureKeyframe {
  /** The pose. */
  pose: FigurePose;
  /** Pause on this pose, in ms (part of `durationMs`). Default 0. */
  holdMs?: number;
}

/** Easing applied to every transition between keyframes. */
export type Easing = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';

/**
 * How keyframes are sequenced:
 * - `pingpong` — 0 → 1 → … → n−1 → … → 1 → 0 (start → end → start).
 * - `cycle` — 0 → 1 → … → n−1 → 0 (for alternating / circular moves).
 */
export type LoopMode = 'pingpong' | 'cycle';

/** Scenery drawn behind the figure (thin, muted). */
export type PropId = 'mat' | 'matTop' | 'door' | 'doorJamb' | 'wall' | 'chair' | 'bench';

/** A prop and where it stands. */
export interface PropSpec {
  /** Kind of prop. */
  id: PropId;
  /**
   * Horizontal position: centre of a door / jamb, face of a wall (it extends to the right edge),
   * left edge of a chair / bench.
   */
  x?: number;
  /** Vertical parameter: door anchor height (where the band hangs), chair seat, bench top. */
  y?: number;
  /** Width of a bench (sofa / table). Default: up to the right edge of the viewBox. */
  w?: number;
}

/** A resistance band drawn as a polyline through points computed every frame. */
export interface BandSpec {
  /** Points the band passes through, in order (at least two). */
  points: readonly PointRef[];
  /** Stroke width; thicker for several bands combined. Default `3`. */
  width?: number;
}

/** The 7 kg bar. */
export interface BarSpec {
  /** Where the bar sits (side view: seen end-on as a disc). */
  at: PointRef;
}

/** A complete looping demo for one exercise. */
export interface FigureAnimation {
  /** Camera. */
  view: FigureView;
  /** 2–4 key poses. */
  keyframes: readonly FigureKeyframe[];
  /** Length of one full loop in ms, holds included. */
  durationMs: number;
  /** Transition easing. Default `easeInOut`. */
  easing?: Easing;
  /** Sequencing. Default `pingpong`. */
  loop?: LoopMode;
  /** Index of the most informative keyframe, shown when not animating. Default 1. */
  keyPose?: number;
  /** Scenery. */
  props?: readonly PropSpec[];
  /** Bands. */
  bands?: readonly BandSpec[];
  /** Bar, if used. */
  bar?: BarSpec;
}
