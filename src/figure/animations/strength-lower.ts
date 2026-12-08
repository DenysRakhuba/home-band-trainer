import { FLOOR_Y } from '../rig';
import { SOFA_EDGE_X, SOFA_LEFT, SOFA_TOP_Y } from '../props';
import { STAND, SUPINE, kf, pose, relArm } from '../poses';
import type { FigureAnimation, FigurePose } from '../types';

/** Ids of the lower-body strength animations in this file. */
export type StrengthLowerId =
  | 'band-squat'
  | 'bar-squat'
  | 'bulgarian-split-squat'
  | 'band-single-leg-rdl'
  | 'bar-romanian-deadlift'
  | 'glute-bridge'
  | 'band-hip-thrust'
  | 'bar-glute-bridge';

/** Squat pose at a given depth with arms given relative to the torso. */
function squat(depth: 'top' | 'bottom', armUpper: number, armLower: number): FigurePose {
  const torso = depth === 'top' ? 3 : 40;
  const legs =
    depth === 'top' ? { thigh: 180, shin: 180, foot: 90 } : { thigh: 100, shin: 210, foot: 90 };
  return pose(STAND, {
    torso,
    neck: depth === 'top' ? 3 : 28,
    legs,
    armNear: relArm(torso, armUpper, armLower),
    armFar: relArm(torso, armUpper + 3, armLower + 2),
  });
}

/** Hands on the front of the shoulders holding the band loop. */
const bandSquatTop = squat('top', 168, -12);
const bandSquatBottom = squat('bottom', 168, -12);
/** Hands holding the bar on the back of the shoulders. */
const barSquatTop = squat('top', 208, 12);
const barSquatBottom = squat('bottom', 208, 12);

/**
 * Bulgarian split squat: near (front) foot planted on the band, far instep on the sofa,
 * hands holding the band loop on the front of the shoulders.
 */
const SPLIT_X = 112;
const rearFoot = { x: SOFA_EDGE_X - 6, y: SOFA_TOP_Y - 4 };
const splitTop = pose(STAND, {
  root: { x: SPLIT_X, y: FLOOR_Y },
  torso: 6,
  neck: 6,
  legNear: { thigh: 172, shin: 186, foot: 90 },
  legFar: { thigh: 200, shin: 200, foot: 290, target: rearFoot, bend: -1 },
  armNear: relArm(6, 168, -12),
  armFar: relArm(6, 171, -10),
});
const splitBottom = pose(splitTop, {
  torso: 16,
  neck: 12,
  legNear: { thigh: 96, shin: 200, foot: 90 },
  armNear: relArm(16, 168, -12),
  armFar: relArm(16, 171, -10),
});

/** Romanian deadlift: soft knees, hips back, flat back, arms hanging close to the legs. */
const rdlTop = pose(STAND, { arms: { upper: 182, lower: 182 } });
const rdlBottom = pose(STAND, {
  torso: 72,
  neck: 78,
  legs: { thigh: 142, shin: 195, foot: 90 },
  armNear: { upper: 194, lower: 194 },
  armFar: { upper: 196, lower: 196 },
});

/** Glute bridge: feet and shoulders planted, hips rise to a straight line shoulder–knee. */
const FEET = { x: 142, y: FLOOR_Y };
const bridgeDown = pose(SUPINE, {
  root: { x: 100, y: FLOOR_Y - 3 },
  legNear: { thigh: 40, shin: 160, foot: 90, target: FEET },
  legFar: { thigh: 40, shin: 160, foot: 90, target: { x: FEET.x - 2, y: FLOOR_Y } },
  armNear: { upper: 90, lower: 90, target: { x: 104, y: FLOOR_Y }, bend: -1 },
  armFar: { upper: 90, lower: 90, target: { x: 102, y: FLOOR_Y }, bend: -1 },
});
const bridgeUp = pose(bridgeDown, {
  root: { x: 90, y: 146 },
  torso: -136.7,
  neck: -76,
});

/** Single-leg RDL: x of the planted (far) ankle; the near leg is the free one. */
const SL_X = 100;
/** Face of the wall in front of the figure. */
const SL_WALL_X = SL_X + 54;
/** Standing tall-ish on the far foot, near toes just off the floor, far hand on the wall. */
const slRdlTop = pose(STAND, {
  anchor: undefined,
  root: { x: SL_X - 2, y: FLOOR_Y - 73 },
  torso: 18,
  neck: 20,
  legFar: { thigh: 180, shin: 180, foot: 90, target: { x: SL_X, y: FLOOR_Y }, bend: -1 },
  legNear: { thigh: 190, shin: 206, foot: 112 },
  armNear: { upper: 180, lower: 180 },
  armFar: { upper: 90, lower: 90, target: { x: SL_WALL_X - 3.5, y: 82 }, bend: 1 },
});
/** Hinged to a "T": hips back, free leg in line with the torso, hand slides down the wall. */
const slRdlBottom = pose(slRdlTop, {
  root: { x: SL_X - 12, y: FLOOR_Y - 70.5 },
  torso: 70,
  neck: 74,
  legNear: { thigh: 250, shin: 250, foot: 160 },
  armNear: { upper: 180, lower: 180 },
  armFar: { target: { x: SL_WALL_X - 3.5, y: 112 } },
});

/** Hip thrust: upper back on the sofa edge, feet planted, band across the hips held down by hand. */
const THRUST_NECK = { x: SOFA_EDGE_X - 8, y: SOFA_TOP_Y - 4 };
const THRUST_FEET = { x: 120, y: FLOOR_Y };
const THRUST_HANDS = { x: 66, y: FLOOR_Y };
const thrustDown: FigurePose = {
  root: THRUST_NECK,
  anchor: 'neck',
  torso: -50,
  neck: -70,
  legNear: { thigh: 60, shin: 170, foot: 90, target: THRUST_FEET },
  legFar: { thigh: 60, shin: 170, foot: 90, target: { x: THRUST_FEET.x - 2, y: FLOOR_Y } },
  armNear: { upper: 150, lower: 150, target: THRUST_HANDS, bend: 1 },
  armFar: { upper: 150, lower: 150, target: { x: THRUST_HANDS.x - 2, y: FLOOR_Y }, bend: 1 },
};
/** Hips up: knees, hips and shoulders in one straight line. */
const thrustUp = pose(thrustDown, { torso: -90, neck: -80 });

/** Bar resting on the hip crease (hands hold it). */
const BAR_ON_HIPS = { joint: 'pelvis', dx: 2, dy: -8 } as const;
const barBridgeDown = pose(bridgeDown, {
  armNear: { target: BAR_ON_HIPS, bend: 1 },
  armFar: { target: BAR_ON_HIPS, bend: 1 },
});
const barBridgeUp = pose(bridgeUp, {
  armNear: { target: BAR_ON_HIPS, bend: 1 },
  armFar: { target: BAR_ON_HIPS, bend: 1 },
});

/** Lower-body strength animations. */
export const STRENGTH_LOWER_ANIMATIONS: Readonly<Record<StrengthLowerId, FigureAnimation>> = {
  'band-squat': {
    view: 'side',
    durationMs: 2600,
    keyframes: [kf(bandSquatTop, 200), kf(bandSquatBottom, 250)],
    // Two bands combined: drawn thicker.
    bands: [{ points: ['footNear', { joint: 'neck', dx: -3, dy: 3 }], width: 5 }],
  },
  'bar-squat': {
    view: 'side',
    durationMs: 2600,
    keyframes: [kf(barSquatTop, 200), kf(barSquatBottom, 250)],
    bar: { at: 'handNear' },
  },
  'bulgarian-split-squat': {
    view: 'side',
    durationMs: 3200,
    easing: 'easeInOut',
    keyframes: [kf(splitTop, 200), kf(splitBottom, 250)],
    props: [SOFA_LEFT],
    bands: [{ points: ['footNear', { joint: 'neck', dx: -3, dy: 3 }] }],
  },
  'band-single-leg-rdl': {
    view: 'side',
    durationMs: 3400,
    keyframes: [kf(slRdlTop, 200), kf(slRdlBottom, 300)],
    props: [{ id: 'wall', x: SL_WALL_X }],
    bands: [{ points: ['footFar', 'handNear'] }],
  },
  'bar-romanian-deadlift': {
    view: 'side',
    durationMs: 2800,
    keyframes: [kf(rdlTop, 200), kf(rdlBottom, 250)],
    bar: { at: 'handNear' },
  },
  'glute-bridge': {
    view: 'side',
    durationMs: 2600,
    keyframes: [kf(bridgeDown, 200), kf(bridgeUp, 600)],
    props: [{ id: 'mat' }],
  },
  'band-hip-thrust': {
    view: 'side',
    durationMs: 2800,
    keyframes: [kf(thrustDown, 200), kf(thrustUp, 800)],
    props: [SOFA_LEFT],
    bands: [{ points: ['handNear', { joint: 'pelvis', dx: 1, dy: -6 }, 'handFar'] }],
  },
  'bar-glute-bridge': {
    view: 'side',
    durationMs: 2800,
    keyframes: [kf(barBridgeDown, 200), kf(barBridgeUp, 800)],
    props: [{ id: 'mat' }],
    bar: { at: BAR_ON_HIPS },
  },
};
