/** One option of a {@link SegmentedControl}. */
export interface SegmentedOption<T extends string> {
  /** Value reported to `onChange`. */
  value: T;
  /** Visible label. */
  label: string;
  /** `data-testid` of the option button. */
  testId?: string;
  /** Accessible name when the visible label is too terse (e.g. "EN"). */
  ariaLabel?: string;
}

/** Props of {@link SegmentedControl}. */
export interface SegmentedControlProps<T extends string> {
  /** Options, in display order. */
  options: readonly SegmentedOption<T>[];
  /** Currently selected value. */
  value: T;
  /** Called with the tapped option's value. */
  onChange: (value: T) => void;
  /** Accessible name of the group. */
  ariaLabel: string;
  /** `data-testid` of the group. */
  testId?: string;
  /** `sm` for header-size controls, `md` (default) for full-width page controls. */
  size?: 'sm' | 'md';
  /** Extra classes for the group. */
  className?: string;
}

/**
 * Pill-style group of mutually exclusive buttons. Each option is a `<button aria-pressed>`
 * so it is a 44px tap target and easy to address from Playwright.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  testId,
  size = 'md',
  className = '',
}: SegmentedControlProps<T>) {
  const pad = size === 'sm' ? 'min-w-11 px-2 text-sm' : 'flex-1 px-3 text-base';
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-testid={testId}
      className={`flex rounded-xl bg-surface-2 p-1 ${size === 'md' ? 'w-full' : ''} ${className}`}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={selected}
            aria-label={opt.ariaLabel}
            data-testid={opt.testId}
            onClick={() => onChange(opt.value)}
            className={`min-h-11 rounded-lg font-semibold transition-colors ${pad} ${
              selected ? 'bg-accent text-accent-ink' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
