import { FLOOR_Y } from '../rig';
import { BENCH_TOP_Y, BENCH_X, DOOR_ANCHOR, door, doorAnchor } from '../props';
import { FRONT_STAND, STAND, SUPINE, kf, pose } from '../poses';
import type { FigureAnimation, FigurePose } from '../types';
import { INCLINE_BOTTOM, INCLINE_TOP, PUSH_UP_BOTTOM, PUSH_UP_TOP } from './warmup';

/** Ids of the upper-body strength animations in this file. */
export type StrengthUpperId =
  | 'band-push-up'
  | 'incline-push-up'
  | 'band-bent-over-row'
  | 'face-pull'
  | 'band-overhead-press'
  | 'band-biceps-curl'
  | 'band-overhead-triceps-extension'
  | 'band-pulldown'
  | 'band-floor-press'
  | 'band-one-arm-row'
  | 'band-lateral-raise'
  | 'seated-band-row'
  | 'bar-bent-over-row'
  | 'prone-y-t-raise';

/** Athletic stance facing the door at the right edge, knees soft. */
const FACE_STANCE = pose(STAND, {
  root: { x: 78, y: FLOOR_Y },
  legNear: { thigh: 172, shin: 188, foot: 90 },
  legFar: { thigh: 190, shin: 192, foot: 95 },
});

/** Bent-over row standing on the band: hips hinged, flat back ~48°, knees soft, arms hanging. */
const BAND_BENT = pose(STAND, {
  torso: 52,
  neck: 62,
  legs: { thigh: 160, shin: 188, foot: 90 },
  armNear: { upper: 178, lower: 178 },
  armFar: { upper: 180, lower: 180 },
});
/** Elbows driven back, hands at the waist. */
const bandBentEnd = pose(BAND_BENT, {
  armNear: { upper: 236, lower: 172 },
  armFar: { upper: 238, lower: 174 },
});

const FACE_Y = 60;
const facePullStart = pose(FACE_STANCE, {
  torso: 4,
  neck: 4,
  armNear: { upper: 82, lower: 82 },
  armFar: { upper: 84, lower: 84 },
});
const facePullEnd = pose(FACE_STANCE, {
  torso: -3,
  neck: -3,
  armNear: { upper: 262, lower: 18, len: 0.75 },
  armFar: { upper: 264, lower: 20, len: 0.75 },
});

/** Front view: hands at the shoulders, elbows out and down. */
const pressStart = pose(FRONT_STAND, { arms: { upper: 118, lower: 6 } });
const pressEnd = pose(FRONT_STAND, { arms: { upper: 12, lower: 6 } });

const curlStart = pose(STAND, {
  armNear: { upper: 178, lower: 176 },
  armFar: { upper: 180, lower: 178 },
});
const curlEnd = pose(STAND, {
  armNear: { upper: 172, lower: 22 },
  armFar: { upper: 174, lower: 24 },
});

/** Split stance, band under the back (far) foot, elbows up, hands behind the head. */
const TRI_STANCE = pose(STAND, {
  root: { x: 108, y: FLOOR_Y },
  legNear: { thigh: 172, shin: 184, foot: 90 },
  legFar: { thigh: 204, shin: 200, foot: 120 },
});
const triStart = pose(TRI_STANCE, {
  torso: 3,
  neck: 6,
  armNear: { upper: 4, lower: 205 },
  armFar: { upper: 6, lower: 207 },
});
const triEnd = pose(TRI_STANCE, {
  torso: 0,
  neck: 4,
  armNear: { upper: 2, lower: 4 },
  armFar: { upper: 4, lower: 6 },
});

/** Tall kneeling facing the door, band from the door anchor. */
const KNEEL = pose(STAND, {
  anchor: 'kneeNear',
  root: { x: 104, y: FLOOR_Y },
  torso: -8,
  neck: -4,
  legs: { thigh: 180, shin: 270, foot: 270 },
});
const pulldownStart = pose(KNEEL, {
  armNear: { upper: 48, lower: 48 },
  armFar: { upper: 50, lower: 50 },
});
const pulldownEnd = pose(KNEEL, {
  torso: -12,
  armNear: { upper: 196, lower: 28 },
  armFar: { upper: 198, lower: 30 },
});

/** Floor press: on the back, knees bent with feet planted, band behind the shoulder blades. */
const PRESS_FEET = { x: 148, y: FLOOR_Y };
const FLOOR_PRESS = pose(SUPINE, {
  legNear: { thigh: 40, shin: 160, foot: 90, target: PRESS_FEET },
  legFar: { thigh: 40, shin: 160, foot: 90, target: { x: PRESS_FEET.x - 2, y: FLOOR_Y } },
});
/**
 * Bottom: elbows down beside the body at shoulder level (upper arms foreshortened as they point
 * sideways), forearms vertical, hands above the chest.
 */
const floorPressDown = pose(FLOOR_PRESS, {
  armNear: { upper: 96, lower: 2, len: 0.5, lowerLen: 2 },
  armFar: { upper: 98, lower: 0, len: 0.5, lowerLen: 2 },
});
/** Top: arms straight up over the shoulders. */
const floorPressUp = pose(FLOOR_PRESS, {
  armNear: { upper: 2, lower: 2, len: 1, lowerLen: 1 },
  armFar: { upper: 0, lower: 0, len: 1, lowerLen: 1 },
});

/** One-arm row: near foot forward on the band, far hand braced on the near knee. */
const oneArmStart = pose(STAND, {
  root: { x: 126, y: FLOOR_Y },
  torso: 60,
  neck: 70,
  legNear: { thigh: 122, shin: 200, foot: 90 },
  legFar: { thigh: 220, shin: 225, foot: 120, target: { x: 62, y: FLOOR_Y - 7 } },
  armNear: { upper: 182, lower: 182 },
  armFar: { upper: 160, lower: 160, target: { joint: 'kneeNear', dx: 1, dy: -4 }, bend: 1 },
});
const oneArmEnd = pose(oneArmStart, { armNear: { upper: 244, lower: 182 } });

const lateralStart = pose(FRONT_STAND, { arms: { upper: 168, lower: 166 } });
const lateralEnd = pose(FRONT_STAND, { arms: { upper: 96, lower: 92 } });

/** Sitting on the floor, legs forward, band around the soles. */
const SEATED: FigurePose = {
  root: { x: 66, y: FLOOR_Y - 3 },
  torso: 8,
  neck: 8,
  armNear: { upper: 100, lower: 100 },
  armFar: { upper: 101, lower: 101 },
  legNear: { thigh: 86, shin: 93, foot: 2 },
  legFar: { thigh: 86, shin: 93, foot: 2 },
};
const seatedEnd = pose(SEATED, {
  torso: -6,
  neck: -4,
  armNear: { upper: 212, lower: 96 },
  armFar: { upper: 214, lower: 98 },
});

/** Bent-over row with the bar: flat back ~55°, knees soft. */
const BENT = pose(STAND, {
  torso: 58,
  neck: 66,
  legs: { thigh: 150, shin: 194, foot: 90 },
  armNear: { upper: 182, lower: 182 },
  armFar: { upper: 182, lower: 182 },
});
const bentEnd = pose(BENT, {
  armNear: { upper: 238, lower: 178 },
  armFar: { upper: 238, lower: 178 },
});

/** Prone, seen from above, head to the right. Arms in a Y and then a T. */
const PRONE_TOP: FigurePose = {
  root: { x: 84, y: 100 },
  torso: 90,
  neck: 90,
  armNear: { upper: 128, lower: 126 },
  armFar: { upper: 128, lower: 126 },
  legNear: { thigh: 268, shin: 270, foot: 270 },
  legFar: { thigh: 268, shin: 270, foot: 270 },
};
const proneT = pose(PRONE_TOP, { arms: { upper: 178, lower: 178 } });

/** Upper-body strength animations. */
export const STRENGTH_UPPER_ANIMATIONS: Readonly<Record<StrengthUpperId, FigureAnimation>> = {
  'band-push-up': {
    view: 'side',
    durationMs: 2400,
    keyframes: [kf(PUSH_UP_TOP, 200), kf(PUSH_UP_BOTTOM, 150)],
    bands: [{ points: ['handNear', { joint: 'shoulderNear', dx: -7, dy: -6 }, 'handFar'] }],
  },
  'incline-push-up': {
    view: 'side',
    durationMs: 2400,
    keyframes: [kf(INCLINE_TOP, 200), kf(INCLINE_BOTTOM, 150)],
    props: [{ id: 'bench', x: BENCH_X, y: BENCH_TOP_Y }],
  },
  'band-bent-over-row': {
    view: 'side',
    durationMs: 3200,
    keyframes: [kf(BAND_BENT, 150), kf(bandBentEnd, 1000)],
    bands: [{ points: ['footNear', 'handNear'] }],
  },
  'face-pull': {
    view: 'side',
    durationMs: 2600,
    keyframes: [kf(facePullStart, 150), kf(facePullEnd, 500)],
    props: [door(FACE_Y)],
    bands: [{ points: [doorAnchor(FACE_Y), 'handNear'] }],
  },
  'band-overhead-press': {
    view: 'front',
    durationMs: 2400,
    keyframes: [kf(pressStart, 200), kf(pressEnd, 250)],
    bands: [{ points: ['footNear', 'handNear'] }, { points: ['footFar', 'handFar'] }],
  },
  'band-biceps-curl': {
    view: 'side',
    durationMs: 2200,
    keyframes: [kf(curlStart, 150), kf(curlEnd, 250)],
    bands: [{ points: ['footNear', 'handNear'] }],
  },
  'band-overhead-triceps-extension': {
    view: 'side',
    durationMs: 2400,
    keyframes: [kf(triStart, 150), kf(triEnd, 250)],
    bands: [{ points: ['footFar', { joint: 'pelvis', dx: -10, dy: 0 }, 'handNear'] }],
  },
  'band-pulldown': {
    view: 'side',
    durationMs: 2600,
    keyframes: [kf(pulldownStart, 150), kf(pulldownEnd, 400)],
    props: [door()],
    bands: [{ points: [DOOR_ANCHOR, 'handNear'] }],
  },
  'band-floor-press': {
    view: 'side',
    durationMs: 2400,
    keyframes: [kf(floorPressDown, 200), kf(floorPressUp, 300)],
    props: [{ id: 'mat' }],
    bands: [{ points: ['handNear', { joint: 'shoulderNear', dx: 2, dy: 3 }, 'handFar'] }],
  },
  'band-one-arm-row': {
    view: 'side',
    durationMs: 2400,
    keyframes: [kf(oneArmStart, 150), kf(oneArmEnd, 400)],
    bands: [{ points: ['footNear', 'handNear'] }],
  },
  'band-lateral-raise': {
    view: 'front',
    durationMs: 2400,
    keyframes: [kf(lateralStart, 150), kf(lateralEnd, 300)],
    bands: [{ points: ['footNear', 'handNear'] }, { points: ['footFar', 'handFar'] }],
  },
  'seated-band-row': {
    view: 'side',
    durationMs: 2600,
    keyframes: [kf(SEATED, 150), kf(seatedEnd, 600)],
    props: [{ id: 'mat' }],
    bands: [{ points: [{ joint: 'footNear', dx: 3, dy: 0 }, 'handNear'] }],
  },
  'bar-bent-over-row': {
    view: 'side',
    durationMs: 2400,
    keyframes: [kf(BENT, 150), kf(bentEnd, 400)],
    bar: { at: 'handNear' },
  },
  'prone-y-t-raise': {
    view: 'top',
    durationMs: 3600,
    keyframes: [kf(PRONE_TOP, 700), kf(proneT, 700)],
    keyPose: 0,
    props: [{ id: 'matTop' }],
  },
};
