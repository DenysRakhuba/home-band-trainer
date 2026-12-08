import { FLOOR_Y } from '../rig';
import { FRONT_STAND, QUADRUPED, STAND, SUPINE, farAngle, kf, pose, relArm } from '../poses';
import type { FigureAnimation, FigurePose } from '../types';

/** Ids of the mobility, side-lying and stretching animations in this file. */
export type MobilityStretchId =
  | 'cat-cow'
  | 'open-book'
  | 'hip-circles'
  | 'clamshell'
  | 'side-lying-leg-raise'
  | 'childs-pose'
  | 'hip-flexor-stretch'
  | 'hamstring-band-stretch'
  | 'figure-four-stretch'
  | 'supine-twist'
  | 'chest-doorway-stretch';

const cat = pose(QUADRUPED, { spine: 9, neck: 160, torso: 79 });
const cow = pose(QUADRUPED, { spine: -7, neck: 50, torso: 81 });

/** Hip circles: front view, feet planted (IK), pelvis travels around, hands on hips. */
const HIP_FEET_NEAR = { x: 113, y: FLOOR_Y };
const HIP_FEET_FAR = { x: 87, y: FLOOR_Y };
function hipCircle(dx: number, dy: number, lean: number): FigurePose {
  return pose(FRONT_STAND, {
    root: { x: 100 + dx, y: FRONT_STAND.root.y + dy },
    torso: lean,
    neck: lean * 0.5,
    legNear: { target: HIP_FEET_NEAR, bend: -1 },
    legFar: { target: HIP_FEET_FAR, bend: -1 },
    arms: { upper: 140, lower: 230, target: { joint: 'pelvis', dx: 0, dy: -6 }, bend: -1 },
    armNear: { target: { joint: 'hipNear', dx: 2, dy: -5 } },
    armFar: { target: { joint: 'hipFar', dx: -2, dy: -5 } },
  });
}

/**
 * Lying on the far side, seen from the front of the body, head to the left (torso −90).
 * Near limbs are the top ones. Legs are given as drawn angles. The torso is tilted a little so
 * both the (wider) shoulders and the hips rest on the floor.
 */
const T_SIDE = -84.5;
function sideLying(
  top: { thigh: number; shin: number; len?: number },
  bottom: { thigh: number; shin: number; len?: number },
  topArm: { upper: number; lower: number; len?: number },
  neck = -88,
): FigurePose {
  return {
    root: { x: 108, y: FLOOR_Y - 6 },
    torso: T_SIDE,
    neck,
    armNear: topArm,
    armFar: { upper: farAngle(T_SIDE, -90), lower: farAngle(T_SIDE, -90) },
    legNear: { thigh: top.thigh, shin: top.shin, foot: 90, len: top.len ?? 1 },
    legFar: {
      thigh: farAngle(T_SIDE, bottom.thigh),
      shin: farAngle(T_SIDE, bottom.shin),
      foot: farAngle(T_SIDE, 90),
      len: bottom.len ?? 1,
    },
  };
}
const BENT_LEG = { thigh: 72, shin: 109, len: 0.75 };
const TOP_ARM_ON_HIP = { upper: 104, lower: 104 };
const clamClosed = sideLying(BENT_LEG, BENT_LEG, TOP_ARM_ON_HIP);
const CLAM_TOP_ANKLE = { joint: 'ankleFar', dx: 0, dy: -12 } as const;
clamClosed.legNear = { ...clamClosed.legNear, target: CLAM_TOP_ANKLE, bend: -1 };
const clamOpen = pose(clamClosed, { legNear: { len: 0.95 } });
const STRAIGHT = { thigh: 90, shin: 90 };
const legRaiseDown = sideLying(STRAIGHT, STRAIGHT, TOP_ARM_ON_HIP);
const legRaiseUp = sideLying({ thigh: 58, shin: 58 }, STRAIGHT, TOP_ARM_ON_HIP);
const bookClosed = sideLying(BENT_LEG, BENT_LEG, { upper: 172, lower: 172, len: 0.4 }, -96);
const bookOpen = sideLying(BENT_LEG, BENT_LEG, { upper: -12, lower: -14, len: 0.95 }, -70);

/** Child's pose: sitting back on the heels, chest on the thighs, arms long on the floor. */
const CHILD: FigurePose = {
  root: { x: 125, y: FLOOR_Y },
  anchor: 'kneeNear',
  torso: 111,
  neck: 102,
  spine: 6,
  armNear: { upper: 92, lower: 92, target: { x: 178, y: FLOOR_Y }, bend: -1 },
  armFar: { upper: 92, lower: 92, target: { x: 176, y: FLOOR_Y }, bend: -1 },
  legNear: { thigh: 133, shin: 270, foot: 270 },
  legFar: { thigh: 133.5, shin: 270, foot: 270 },
};
const childExhale = pose(CHILD, { torso: 112.5, spine: 4, neck: 104 });

/** Half-kneeling hip-flexor stretch: near foot forward, far knee on the floor behind. */
const backAnkle = { x: 36, y: FLOOR_Y - 1.5 };
const flexorBase = pose(STAND, {
  root: { x: 124, y: FLOOR_Y },
  torso: 0,
  neck: 0,
  legNear: { thigh: 88, shin: 188, foot: 90 },
  legFar: { thigh: 210, shin: 270, foot: 270, target: backAnkle, bend: -1 },
  armNear: relArm(0, 200, 150),
  armFar: relArm(1, 200, 150),
});
const flexorDeep = pose(flexorBase, {
  torso: -4,
  neck: -2,
  legNear: { thigh: 80, shin: 196 },
  armNear: relArm(-4, 200, 150),
  armFar: relArm(-3, 200, 150),
});

/** Hamstring stretch on the back: near leg up, band around the sole, far leg flat. */
const hamBase = pose(SUPINE, {
  root: { x: 108, y: FLOOR_Y - 3 },
  legNear: { thigh: 4, shin: 4, foot: -86 },
  arms: { upper: 30, lower: 30, target: { x: 92, y: 140 }, bend: 1 },
});
const hamDeep = pose(hamBase, {
  legNear: { thigh: -10, shin: -10, foot: -100 },
  arms: { target: { x: 86, y: 138 } },
});

/** Figure-four: far leg in table-top, near ankle crossed over the far knee, hands pull. */
const fourBase = pose(SUPINE, {
  root: { x: 104, y: FLOOR_Y - 3 },
  legFar: { thigh: 14, shin: 100, foot: 10 },
  legNear: {
    thigh: 60,
    shin: 30,
    foot: 120,
    len: 0.7,
    target: { joint: 'kneeFar', dx: 3, dy: -3 },
    bend: 1,
  },
  arms: { upper: 40, lower: 40, target: { joint: 'kneeFar', dx: -6, dy: 8 }, bend: 1 },
});
const fourDeep = pose(fourBase, { legFar: { thigh: -4, shin: 84, foot: -8 } });

/** Supine twist seen from above, head up, arms in a T; bent knees drop to each side. */
const TWIST: FigurePose = {
  root: { x: 100, y: 118 },
  torso: 0,
  neck: 0,
  armNear: { upper: 92, lower: 92 },
  armFar: { upper: 92, lower: 92 },
  legNear: { thigh: 180, shin: 180, foot: 180, len: 0.38 },
  legFar: { thigh: 180, shin: 180, foot: 180, len: 0.38 },
};
function twistTo(sign: 1 | -1): FigurePose {
  const thigh = 180 - sign * 48;
  const shin = 180 + sign * 42;
  return pose(TWIST, {
    neck: -sign * 12,
    legNear: { thigh, shin, foot: shin, len: 1 },
    legFar: { thigh: farAngle(0, thigh), shin: farAngle(0, shin), foot: farAngle(0, shin), len: 1 },
  });
}

/** Doorway chest stretch: near forearm on the jamb behind, step through and lean. */
const JAMB_X = 64;
const doorBase = pose(STAND, {
  root: { x: 96, y: FLOOR_Y },
  torso: 6,
  neck: 6,
  legNear: { thigh: 170, shin: 184, foot: 90 },
  legFar: { thigh: 200, shin: 200, foot: 110, target: { x: 70, y: FLOOR_Y - 4 } },
  armNear: { upper: 268, lower: 0, target: { x: JAMB_X + 7, y: 44 }, bend: -1 },
  armFar: { upper: 175, lower: 170 },
});
const doorLean = pose(doorBase, {
  torso: 14,
  neck: 12,
  legNear: { thigh: 160, shin: 190 },
});

/** Mobility, side-lying and stretching animations. */
export const MOBILITY_STRETCH_ANIMATIONS: Readonly<Record<MobilityStretchId, FigureAnimation>> = {
  'cat-cow': {
    view: 'side',
    durationMs: 4400,
    keyframes: [kf(cat, 500), kf(cow, 500)],
    keyPose: 0,
    props: [{ id: 'mat' }],
  },
  'open-book': {
    view: 'front',
    durationMs: 4400,
    keyframes: [kf(bookClosed, 400), kf(bookOpen, 900)],
    props: [{ id: 'mat' }],
  },
  'hip-circles': {
    view: 'front',
    loop: 'cycle',
    easing: 'linear',
    durationMs: 3200,
    keyframes: [
      kf(hipCircle(-8, 0, 7)),
      kf(hipCircle(0, 2, 0)),
      kf(hipCircle(8, 0, -7)),
      kf(hipCircle(0, -1, 0)),
    ],
    keyPose: 0,
  },
  clamshell: {
    view: 'front',
    durationMs: 2400,
    keyframes: [kf(clamClosed, 200), kf(clamOpen, 300)],
    props: [{ id: 'mat' }],
  },
  'side-lying-leg-raise': {
    view: 'front',
    durationMs: 2400,
    keyframes: [kf(legRaiseDown, 200), kf(legRaiseUp, 300)],
    props: [{ id: 'mat' }],
  },
  'childs-pose': {
    view: 'side',
    durationMs: 5000,
    keyframes: [kf(CHILD, 600), kf(childExhale, 600)],
    keyPose: 0,
    props: [{ id: 'mat' }],
  },
  'hip-flexor-stretch': {
    view: 'side',
    durationMs: 5000,
    keyframes: [kf(flexorBase, 600), kf(flexorDeep, 900)],
    props: [{ id: 'mat' }],
  },
  'hamstring-band-stretch': {
    view: 'side',
    durationMs: 5000,
    keyframes: [kf(hamBase, 600), kf(hamDeep, 900)],
    props: [{ id: 'mat' }],
    bands: [{ points: ['handNear', { joint: 'footNear', dx: 0, dy: -3 }, 'handFar'] }],
  },
  'figure-four-stretch': {
    view: 'side',
    durationMs: 5000,
    keyframes: [kf(fourBase, 600), kf(fourDeep, 900)],
    props: [{ id: 'mat' }],
  },
  'supine-twist': {
    view: 'top',
    loop: 'cycle',
    durationMs: 7200,
    keyframes: [kf(TWIST, 200), kf(twistTo(1), 1400), kf(TWIST, 200), kf(twistTo(-1), 1400)],
    props: [{ id: 'matTop' }],
  },
  'chest-doorway-stretch': {
    view: 'side',
    durationMs: 5000,
    keyframes: [kf(doorBase, 600), kf(doorLean, 900)],
    props: [{ id: 'doorJamb', x: JAMB_X }],
  },
};
