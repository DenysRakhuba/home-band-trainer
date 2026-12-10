import { FLOOR_Y } from '../rig';
import { DOOR_ANCHOR, door } from '../props';
import { QUADRUPED, STAND, SUPINE, farAngle, kf, pose } from '../poses';
import type { FigureAnimation, FigurePose } from '../types';

/** Ids of the core animations in this file. */
export type CoreId =
  'plank' | 'side-plank' | 'knee-side-plank' | 'kneeling-band-crunch' | 'bird-dog' | 'dead-bug';

/** Forearm plank: toes planted, elbows under the shoulders, forearms flat forward. */
function plank(alpha: number): FigurePose {
  return {
    root: { x: 30, y: FLOOR_Y },
    anchor: 'toeNear',
    torso: 90 - alpha,
    neck: 90 - alpha - 4,
    armNear: { upper: 180, lower: 90, target: { x: 166, y: FLOOR_Y }, bend: 1 },
    armFar: { upper: 180, lower: 90, target: { x: 164, y: FLOOR_Y }, bend: 1 },
    legNear: { thigh: 270 - alpha, shin: 270 - alpha, foot: 170 },
    legFar: { thigh: 270 - alpha, shin: 270 - alpha, foot: 170 },
  };
}

/**
 * Side plank seen from the front of the body: lying on the far side, head to the left,
 * far forearm on the floor, near arm reaching up. `t` is the torso angle.
 */
function sidePlank(t: number, knees: boolean): FigurePose {
  const legDrawn = t + 180;
  const elbowFloor = { x: knees ? 72 : 58, y: FLOOR_Y };
  return {
    root: knees ? { x: 150, y: FLOOR_Y } : { x: 172, y: FLOOR_Y },
    anchor: knees ? 'kneeFar' : 'ankleFar',
    torso: t,
    neck: t,
    armNear: { upper: 2, lower: 0 },
    armFar: {
      upper: farAngle(t, 180),
      lower: farAngle(t, 270),
      target: { x: elbowFloor.x - 20, y: FLOOR_Y },
      bend: 1,
    },
    legNear: knees
      ? { thigh: legDrawn, shin: legDrawn - 150, foot: legDrawn - 150, lowerLen: 0.45 }
      : { thigh: legDrawn, shin: legDrawn, foot: 90 },
    legFar: knees
      ? {
          thigh: farAngle(t, legDrawn),
          shin: farAngle(t, legDrawn - 150),
          foot: farAngle(t, legDrawn - 150),
          lowerLen: 0.45,
        }
      : { thigh: farAngle(t, legDrawn), shin: farAngle(t, legDrawn), foot: farAngle(t, 90) },
  };
}

/**
 * Kneeling crunch: facing the door, hands at the head, band from the top of the door.
 * The legs are identical in both poses so the hips stay still while the torso curls.
 */
const crunchUp = pose(STAND, {
  anchor: 'kneeNear',
  root: { x: 92, y: FLOOR_Y },
  torso: 12,
  neck: 16,
  legs: { thigh: 164, shin: 270, foot: 270 },
  armNear: { target: { joint: 'head', dx: 7, dy: 1 }, bend: 1 },
  armFar: { target: { joint: 'head', dx: 8, dy: 3 }, bend: 1 },
});
const crunchDown = pose(crunchUp, { torso: 88, neck: 140, spine: 9 });

/** Bird dog: near arm and far leg extended, then the other pair. */
const birdNear = pose(QUADRUPED, {
  armNear: { upper: 84, lower: 84, target: undefined },
  legFar: { thigh: 272, shin: 272, foot: 190 },
});
const birdFar = pose(QUADRUPED, {
  armFar: { upper: 86, lower: 86, target: undefined },
  legNear: { thigh: 272, shin: 272, foot: 190 },
});

/** Dead bug: arms up, legs in table-top; then opposite arm and leg lowered towards the floor. */
const BUG = pose(SUPINE, {
  root: { x: 102, y: FLOOR_Y - 3 },
  arms: { upper: 2, lower: 2 },
  legNear: { thigh: 0, shin: 90, foot: 0 },
  legFar: { thigh: 2, shin: 92, foot: 0 },
});
const bugNear = pose(BUG, {
  armNear: { upper: -72, lower: -72 },
  legFar: { thigh: 80, shin: 80, foot: 20 },
});
const bugFar = pose(BUG, {
  armFar: { upper: -72, lower: -72 },
  legNear: { thigh: 80, shin: 80, foot: 20 },
});

/** Core animations. */
export const CORE_ANIMATIONS: Readonly<Record<CoreId, FigureAnimation>> = {
  plank: {
    view: 'side',
    durationMs: 3600,
    keyframes: [kf(plank(6)), kf(plank(7.5))],
    props: [{ id: 'mat' }],
  },
  'side-plank': {
    view: 'front',
    durationMs: 3600,
    keyframes: [kf(sidePlank(-75, false)), kf(sidePlank(-77, false))],
    props: [{ id: 'mat' }],
  },
  'knee-side-plank': {
    view: 'front',
    durationMs: 3600,
    keyframes: [kf(sidePlank(-66, true)), kf(sidePlank(-68, true))],
    props: [{ id: 'mat' }],
  },
  'kneeling-band-crunch': {
    view: 'side',
    durationMs: 3000,
    keyframes: [kf(crunchUp, 200), kf(crunchDown, 500)],
    props: [{ id: 'mat' }, door()],
    bands: [{ points: [DOOR_ANCHOR, 'handNear'] }],
  },
  'bird-dog': {
    view: 'side',
    loop: 'cycle',
    durationMs: 6000,
    keyframes: [kf(QUADRUPED, 200), kf(birdNear, 900), kf(QUADRUPED, 200), kf(birdFar, 900)],
    props: [{ id: 'mat' }],
  },
  'dead-bug': {
    view: 'side',
    loop: 'cycle',
    durationMs: 5200,
    keyframes: [kf(BUG, 200), kf(bugNear, 400), kf(BUG, 200), kf(bugFar, 400)],
    props: [{ id: 'mat' }],
  },
};
