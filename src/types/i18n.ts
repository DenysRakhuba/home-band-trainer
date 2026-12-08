/**
 * Languages the app can show content in.
 * - `en` — English (the UI language).
 * - `uk` — Ukrainian (available for exercise names, cues and notes).
 */
export type Locale = 'en' | 'uk';

/** All supported locales, in toggle order. */
export const LOCALES: readonly Locale[] = ['en', 'uk'] as const;

/**
 * A piece of user-facing content written in every supported language.
 * Used for exercise names, technique cues and notes — not for UI chrome,
 * which is English-only.
 */
export interface LocalizedText {
  /** English text. */
  en: string;
  /** Ukrainian text. */
  uk: string;
}
