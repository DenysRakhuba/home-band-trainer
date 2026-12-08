import type { ProfileId, WorkoutId } from '@/types';

/**
 * Route patterns (HashRouter) and typed path builders.
 * All in-app navigation must use the builders.
 */
export const routes = {
  /** Profile picker. */
  home: '/',
  /** Workout picker for a profile. */
  workouts: '/:profile',
  /** Workout table. */
  overview: '/:profile/:workoutId',
  /** Session player. Query: `start=<itemId>`, `warmup=0|1`, `cooldown=0|1`. */
  session: '/:profile/:workoutId/session',
  /** Dev-only gallery of every figure animation. */
  figures: '/dev/figures',
} as const;

/** Query parameters understood by the session route. */
export interface SessionQuery {
  /** Start at this workout row (`WorkoutItem.id`) instead of the beginning. */
  start?: string;
  /** Include warm-up (default true unless `start` is given). */
  warmup?: boolean;
  /** Include stretching (default true). */
  cooldown?: boolean;
}

/** Typed path builders. */
export const paths = {
  home: () => '/',
  workouts: (profile: ProfileId) => `/${profile}`,
  overview: (profile: ProfileId, workoutId: WorkoutId) => `/${profile}/${workoutId}`,
  session: (profile: ProfileId, workoutId: WorkoutId, query: SessionQuery = {}) => {
    const params = new URLSearchParams();
    if (query.start) params.set('start', query.start);
    if (query.warmup !== undefined) params.set('warmup', query.warmup ? '1' : '0');
    if (query.cooldown !== undefined) params.set('cooldown', query.cooldown ? '1' : '0');
    const qs = params.toString();
    return `/${profile}/${workoutId}/session${qs ? `?${qs}` : ''}`;
  },
  figures: () => '/dev/figures',
};
