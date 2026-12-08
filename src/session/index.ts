/**
 * Public session-engine API: plan building, the pure session reducer and selectors,
 * React hooks for the session player, and audio/vibration cues.
 * See `src/types/session.ts` for the contract.
 */
export { buildSessionPlan, findStepIndexForItem, getPhaseRange, isSameItem } from './plan';
export type { PhaseRange } from './plan';
export {
  createSessionState,
  sessionReducer,
  getCurrentStep,
  getNextStep,
  getRemainingMs,
  getSessionProgress,
  getSessionItems,
  findNextPendingStep,
  STALE_TICK_TOLERANCE_MS,
  MIN_REMAINING_MS,
} from './reducer';
export type {
  SessionEngineAction,
  SessionProgress,
  SessionItemEntry,
  ItemStatus,
} from './reducer';
export { useSession, TIMER_TICK_MS, END_VIBRATION } from './useSession';
export type { UseSessionResult, UseSessionOptions } from './useSession';
export {
  saveSession,
  loadSession,
  clearSavedSession,
  planSignature,
  SESSION_STORAGE_KEY,
  SESSION_MAX_AGE_MS,
} from './persistence';
export type { SavedSession } from './persistence';
export { useWakeLock } from './useWakeLock';
export { beep, unlockAudio, vibrate } from './audio';
export type { BeepKind } from './audio';
