import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { PREFERENCES_STORAGE_KEY, PreferencesProvider, usePreferences } from './preferences';

const wrapper = ({ children }: { children: ReactNode }) => <PreferencesProvider>{children}</PreferencesProvider>;

describe('preferences', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('defaults, toggles and persists', () => {
    const { result } = renderHook(() => usePreferences(), { wrapper });
    expect(result.current.locale).toBe('en');
    expect(result.current.trainingPhase).toBe('regular');
    act(() => result.current.toggleLocale());
    act(() => result.current.setTrainingPhase('early'));
    expect(result.current.locale).toBe('uk');
    expect(JSON.parse(window.localStorage.getItem(PREFERENCES_STORAGE_KEY)!)).toEqual({
      locale: 'uk',
      trainingPhase: 'early',
    });
  });

  it('restores stored values and ignores garbage', () => {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify({ locale: 'uk', trainingPhase: 'nope' }));
    const { result } = renderHook(() => usePreferences(), { wrapper });
    expect(result.current.locale).toBe('uk');
    expect(result.current.trainingPhase).toBe('regular');
  });

  it('works when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const { result } = renderHook(() => usePreferences(), { wrapper });
    act(() => result.current.setLocale('uk'));
    expect(result.current.locale).toBe('uk');
  });

  it('throws outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => usePreferences())).toThrow(/PreferencesProvider/);
  });
});
