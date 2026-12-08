import type { Locale } from '@/types';
import { usePreferences } from '@/state/preferences';
import { testIds } from '@/testing/testIds';
import { SegmentedControl, type SegmentedOption } from './SegmentedControl';

const OPTIONS: readonly SegmentedOption<Locale>[] = [
  { value: 'en', label: 'EN', ariaLabel: 'English', testId: testIds.app.langOption('en') },
  { value: 'uk', label: 'UK', ariaLabel: 'Ukrainian', testId: testIds.app.langOption('uk') },
];

/** Props of {@link LangToggle}. */
export interface LangToggleProps {
  /** Extra classes. */
  className?: string;
}

/** Global EN/UK switch for exercise content (names, cues, notes). UI chrome stays English. */
export function LangToggle({ className }: LangToggleProps) {
  const { locale, setLocale } = usePreferences();
  return (
    <SegmentedControl
      options={OPTIONS}
      value={locale}
      onChange={setLocale}
      ariaLabel="Exercise language"
      testId={testIds.app.langToggle}
      size="sm"
      className={className}
    />
  );
}
