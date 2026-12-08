import { GROUND_Y } from './rig';
import type { PropSpec, Vec2 } from './types';

/** x of a door seen edge-on at the right edge. */
export const DOOR_X = 184;
/** x of a door seen edge-on at the left edge. */
export const DOOR_LEFT_X = 14;
/** Top of the drawn door leaf. */
export const DOOR_TOP_Y = 26;
/** y of the door anchor at the top of the door (pulldowns). */
export const DOOR_ANCHOR_Y = 33;
/** How far the anchor loop sticks out of the door gap towards the figure. */
const DOOR_ANCHOR_OUT = 5;
/** Left edge of the chair. */
export const CHAIR_X = 14;
/** Seat height of the chair (y of the seat top). */
export const CHAIR_SEAT_Y = 146;
/** Seat depth of the chair. */
export const CHAIR_DEPTH = 38;
/** Left edge of the sofa / table used for incline push-ups. */
export const BENCH_X = 146;
/** Top of the sofa / table. */
export const BENCH_TOP_Y = 128;
/** Front edge (facing the figure) of the sofa standing at the left edge. */
export const SOFA_EDGE_X = 48;
/** Seat height (y of the top) of the sofa standing at the left edge. */
export const SOFA_TOP_Y = 148;

/**
 * Point where the band hangs from a door anchor at height `y`, on the side facing the figure.
 *
 * @param y - Anchor height (band attachment point).
 * @param side - Door at the right (default) or left edge.
 */
export function doorAnchor(y: number, side: 'left' | 'right' = 'right'): Vec2 {
  return side === 'right'
    ? { x: DOOR_X - DOOR_ANCHOR_OUT, y }
    : { x: DOOR_LEFT_X + DOOR_ANCHOR_OUT, y };
}

/** Point of the door anchor at the top of the door (the band hangs from it). */
export const DOOR_ANCHOR: Vec2 = doorAnchor(DOOR_ANCHOR_Y);

/**
 * Door seen edge-on with a door anchor strap at height `y`.
 *
 * @param y - Anchor height, as passed to {@link doorAnchor}.
 * @param side - Door at the right (default) or left edge.
 */
export function door(y: number = DOOR_ANCHOR_Y, side: 'left' | 'right' = 'right'): PropSpec {
  return { id: 'door', x: side === 'right' ? DOOR_X : DOOR_LEFT_X, y };
}

/** Sofa at the left edge, its front edge at {@link SOFA_EDGE_X} (drawn as a bench). */
export const SOFA_LEFT: PropSpec = { id: 'bench', x: -6, y: SOFA_TOP_Y, w: SOFA_EDGE_X + 6 };

/** Ground y re-exported for prop drawing. */
export const PROP_GROUND_Y = GROUND_Y;
