/**
 * Training profile. Each profile has its own program (warm-up, workouts A/B, cool-down).
 * - `male` — strength-focused full-body program (balcony, column anchor, heavy bands).
 * - `female` — back / glutes / core program (indoors, 7 kg bar, light bands).
 */
export type ProfileId = 'male' | 'female';

/** All profiles, in display order. */
export const PROFILE_IDS: readonly ProfileId[] = ['male', 'female'] as const;

/** Human-readable label shown on the profile picker. */
export const PROFILE_LABELS: Readonly<Record<ProfileId, string>> = {
  male: 'Male',
  female: 'Female',
};

/** Type guard for values coming from the URL. */
export function isProfileId(value: unknown): value is ProfileId {
  return value === 'male' || value === 'female';
}
