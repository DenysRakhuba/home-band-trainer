import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Locale, TrainingPhase } from '@/types';

/** localStorage key holding the persisted {@link StoredPreferences}. */
export const PREFERENCES_STORAGE_KEY = 'hbt:prefs:v1';

/** Shape persisted in localStorage. */
export interface StoredPreferences {
  /** Language for exercise names, cues and notes. */
  locale: Locale;
  /** Weeks 1–2 (`early`) or week 3+ (`regular`). */
  trainingPhase: TrainingPhase;
}

/** Defaults used when nothing is stored or storage is unavailable. */
const DEFAULT_PREFERENCES: Readonly<StoredPreferences> = {
  locale: 'en',
  trainingPhase: 'regular',
};

/** Value exposed by {@link usePreferences}. */
export interface PreferencesValue extends StoredPreferences {
  /** Set the global content locale. */
  setLocale: (locale: Locale) => void;
  /** Switch between `en` and `uk`. */
  toggleLocale: () => void;
  /** Set the training phase. */
  setTrainingPhase: (phase: TrainingPhase) => void;
}

const PreferencesContext = createContext<PreferencesValue | null>(null);

function readStored(): StoredPreferences {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return { ...DEFAULT_PREFERENCES };
    const record = parsed as Record<string, unknown>;
    return {
      locale: record.locale === 'uk' || record.locale === 'en' ? record.locale : DEFAULT_PREFERENCES.locale,
      trainingPhase:
        record.trainingPhase === 'early' || record.trainingPhase === 'regular'
          ? record.trainingPhase
          : DEFAULT_PREFERENCES.trainingPhase,
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

function writeStored(prefs: StoredPreferences): void {
  try {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Storage unavailable (private mode, quota, disabled) — keep working in memory.
  }
}

/** Props of {@link PreferencesProvider}. */
export interface PreferencesProviderProps {
  /** App subtree. */
  children: ReactNode;
  /** Initial values overriding the stored ones (useful in tests). */
  initial?: Partial<StoredPreferences>;
}

/**
 * Provides global user preferences (content locale, training phase),
 * persisted in localStorage under {@link PREFERENCES_STORAGE_KEY}.
 * Works without storage (values are then kept in memory only).
 */
export function PreferencesProvider({ children, initial }: PreferencesProviderProps) {
  const [prefs, setPrefs] = useState<StoredPreferences>(() => ({ ...readStored(), ...initial }));

  useEffect(() => {
    writeStored(prefs);
  }, [prefs]);

  const setLocale = useCallback((locale: Locale) => setPrefs((p) => ({ ...p, locale })), []);
  const toggleLocale = useCallback(
    () => setPrefs((p) => ({ ...p, locale: p.locale === 'en' ? 'uk' : 'en' })),
    [],
  );
  const setTrainingPhase = useCallback(
    (trainingPhase: TrainingPhase) => setPrefs((p) => ({ ...p, trainingPhase })),
    [],
  );

  const value = useMemo<PreferencesValue>(
    () => ({ ...prefs, setLocale, toggleLocale, setTrainingPhase }),
    [prefs, setLocale, toggleLocale, setTrainingPhase],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

/**
 * Read and change global preferences. Must be used inside {@link PreferencesProvider}.
 * @throws when called outside the provider.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function usePreferences(): PreferencesValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used inside <PreferencesProvider>');
  return ctx;
}
