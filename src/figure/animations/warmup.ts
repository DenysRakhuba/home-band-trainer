import { FLOOR_Y } from '../rig';
import { FRONT_STAND, STAND, kf, plantFeet, pose, relArm } from '../poses';
import type { FigureAnimation, FigurePose } from '../types';

/** Ids of the warm-up animations in this file. */
export type WarmupId =
  | 'jog-in-place'
  | 'band-pull-apart'
  | 'bodyweight-squat'
  | 'reverse-lunge'
  | 'hip-hinge'
  | 'push-up';

/** Jogging stride with the near knee up (anchored on the far foot). */
const jogNearUp = pose(STAND, {
  anchor: 'ankleFar',
  root: { x: 100, y: FLOOR_Y - 2 },
  torso: 4,
  neck: 4,
  legNear: { thigh: 118, shin: 196, foot: 115 },
  legFar: { thigh: 184, shin: 186, foot: 95 },
  armNear: { upper: 215, lower: 135 },
  armFar: { upper: 145, lower: 60 },
});
const jogMid = pose(STAND, {
  torso: 3,
  neck: 3,
  legNear: { thigh: 175, shin: 190, foot: 90 },
  legFar: { thigh: 176, shin: 190, foot: 90 },
  arms: { upper: 180, lower: 100 },
});
const jogFarUp = pose(jogNearUp, {
  anchor: 'ankleNear',
  legNear: jogNearUp.legFar,
  legFar: jogNearUp.legNear,
  armNear: jogNearUp.armFar,
  armFar: jogNearUp.armNear,
});

/** Front-view arms reaching forward, hands close together in front of the chest. */
const pullApartStart = pose(FRONT_STAND, {
  arms: { upper: 230, lower: 230, len: 0.22, bend: -1 },
  armNear: { target: { x: 104, y: 76 } },
  armFar: { target: { x: 96, y: 76 } },
});
const pullApartMid = pose(FRONT_STAND, {
  arms: { upper: 150, lower: 150, len: 0.62, bend: -1 },
  armNear: { target: { x: 136, y: 72 } },
  armFar: { target: { x: 64, y: 72 } },
});
const pullApartEnd = pose(FRONT_STAND, {
  arms: { upper: 92, lower: 90, len: 1, target: undefined },
});

const squatBottom = pose(STAND, {
  torso: 40,
  neck: 30,
  legs: { thigh: 100, shin: 210, foot: 90 },
  arms: { upper: 88, lower: 88 },
});

/** Reverse lunge, near leg in front (anchored), far knee near the floor. */
const LUNGE_X = 118;
const lungeNearFrontFk = pose(STAND, {
  root: { x: LUNGE_X, y: FLOOR_Y },
  torso: 2,
  neck: 2,
  legNear: { thigh: 92, shin: 182, foot: 90 },
  legFar: { thigh: 216, shin: 287, foot: 165 },
  armNear: { upper: 190, lower: 165 },
  armFar: { upper: 170, lower: 160 },
});
const lungeNearFront = plantFeet(lungeNearFrontFk);
const lungeStand = plantFeet(pose(STAND, { root: { x: LUNGE_X, y: FLOOR_Y } }));
const lungeFarFront = plantFeet(
  pose(lungeNearFrontFk, {
    anchor: 'ankleFar',
    legNear: lungeNearFrontFk.legFar,
    legFar: lungeNearFrontFk.legNear,
  }),
);

const handsOnHips = (torso: number) => relArm(torso, 200, 150);
const hingeTop = pose(STAND, { armNear: handsOnHips(0), armFar: handsOnHips(1) });
const hingeBottom = pose(STAND, {
  torso: 76,
  neck: 82,
  legs: { thigh: 152, shin: 193, foot: 90 },
  armNear: handsOnHips(76),
  armFar: handsOnHips(77),
});

/** Push-up plank: toes planted, hands on the floor under the shoulders. */
const TOE_X = 36;
const HAND_X = 144;
function pushUp(
  alpha: number,
  foot: number,
  handX: number,
  handY: number,
  toeX: number,
): FigurePose {
  return {
    root: { x: toeX, y: FLOOR_Y },
    anchor: 'toeNear',
    torso: 90 - alpha,
    neck: 90 - alpha - 6,
    armNear: { upper: 180, lower: 180, target: { x: handX, y: handY }, bend: 1 },
    armFar: { upper: 180, lower: 180, target: { x: handX - 2, y: handY }, bend: 1 },
    legNear: { thigh: 270 - alpha, shin: 270 - alpha, foot },
    legFar: { thigh: 270 - alpha, shin: 270 - alpha, foot },
  };
}

/** Push-up top / bottom poses (also used by the band push-up). */
export const PUSH_UP_TOP = pushUp(17.4, 160, HAND_X, FLOOR_Y, TOE_X);
/** Bottom of a floor push-up. */
export const PUSH_UP_BOTTOM = pushUp(4, 170, HAND_X, FLOOR_Y, TOE_X);
/** Incline push-up (hands on a sofa / table edge). */
export const INCLINE_TOP = pushUp(39, 141, 150, 146.5, 68);
/** Bottom of the incline push-up. */
export const INCLINE_BOTTOM = pushUp(28, 152, 150, 146.5, 68);

/** Warm-up animations. */
export const WARMUP_ANIMATIONS: Readonly<Record<WarmupId, FigureAnimation>> = {
  'jog-in-place': {
    view: 'side',
    loop: 'cycle',
    easing: 'linear',
    durationMs: 1000,
    keyframes: [kf(jogNearUp), kf(jogMid), kf(jogFarUp), kf(jogMid)],
    keyPose: 0,
  },
  'band-pull-apart': {
    view: 'front',
    durationMs: 2400,
    keyframes: [kf(pullApartStart, 200), kf(pullApartMid), kf(pullApartEnd, 400)],
    keyPose: 2,
    bands: [{ points: ['handNear', 'handFar'] }],
  },
  'bodyweight-squat': {
    view: 'side',
    durationMs: 2400,
    keyframes: [kf(STAND, 200), kf(squatBottom, 250)],
  },
  'reverse-lunge': {
    view: 'side',
    loop: 'cycle',
    durationMs: 4400,
    keyframes: [
      kf(lungeStand, 200),
      kf(lungeNearFront, 300),
      kf(lungeStand, 200),
      kf(lungeFarFront, 300),
    ],
  },
  'hip-hinge': {
    view: 'side',
    durationMs: 2600,
    keyframes: [kf(hingeTop, 200), kf(hingeBottom, 300)],
  },
  'push-up': {
    view: 'side',
    durationMs: 2200,
    keyframes: [kf(PUSH_UP_TOP, 200), kf(PUSH_UP_BOTTOM, 150)],
  },
};
