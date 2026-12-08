import { useState } from 'react';
import type { Locale, LocalizedText } from '@/types';
import { usePreferences } from '@/state/preferences';
import { localize, otherLocale } from '@/lib/format';

/** Props of {@link LocalizedName}. */
export interface LocalizedNameProps {
  /** Name in every language. */
  text: LocalizedText;
  /** `data-testid` of the button. */
  testId?: string;
  /** Extra classes for the button (e.g. font size). */
  className?: string;
}

/**
 * Exercise name in the global locale. Tapping it flips only THIS instance to the other
 * language; the small badge shows which language is displayed. Changing the global
 * locale resets the local override.
 */
export function LocalizedName({ text, testId, className = '' }: LocalizedNameProps) {
  const { locale } = usePreferences();
  // Remember which global locale the user flipped away from; changing the global locale resets it.
  const [flippedFrom, setFlippedFrom] = useState<Locale | null>(null);
  const shown: Locale = flippedFrom === locale ? otherLocale(locale) : locale;
  const next = otherLocale(shown);

  return (
    <button
      type="button"
      data-testid={testId}
      data-locale={shown}
      title={`Show in ${next === 'uk' ? 'Ukrainian' : 'English'}`}
      onClick={() => setFlippedFrom(flippedFrom === locale ? null : locale)}
      className={`group inline-flex min-h-11 items-center gap-2 rounded-lg text-left font-semibold text-ink ${className}`}
    >
      <span lang={shown}>{localize(text, shown)}</span>
      <span
        aria-hidden="true"
        className="rounded border border-surface-3 px-1 text-[0.625rem] font-bold leading-4 text-ink-muted group-hover:text-ink"
      >
        {shown.toUpperCase()}
      </span>
    </button>
  );
}
