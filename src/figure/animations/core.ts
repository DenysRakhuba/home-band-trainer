import { FLOOR_Y } from '../rig';
import { door, doorAnchor } from '../props';
import { FRONT_STAND, QUADRUPED, SUPINE, farAngle, kf, pose } from '../poses';
import type { FigureAnimation, FigurePose } from '../types';

/** Ids of the core animations in this file. */
export type CoreId =
  'plank' | 'side-plank' | 'knee-side-plank' | 'pallof-press' | 'bird-dog' | 'dead-bug';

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
 * Front view, standing side-on to a door at the left (seen edge-on), anchor at chest height;
 * hands together at the sternum, band pulling sideways.
 */
const PALLOF_HANDS = { x: 100, y: 84 };
const pallofIn = pose(FRONT_STAND, {
  legs: { thigh: 172, shin: 176 },
  arms: { upper: 160, lower: 300, len: 1, target: PALLOF_HANDS, bend: -1 },
});
const pallofOut = pose(pallofIn, {
  arms: { upper: 220, lower: 220, len: 0.36, target: { x: 100, y: 80 }, bend: -1 },
});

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
  'pallof-press': {
    view: 'front',
    durationMs: 3200,
    keyframes: [kf(pallofIn, 200), kf(pallofOut, 1000)],
    props: [door(PALLOF_HANDS.y, 'left')],
    bands: [{ points: [doorAnchor(PALLOF_HANDS.y, 'left'), 'handNear'] }],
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
