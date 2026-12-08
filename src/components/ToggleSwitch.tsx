/** Props of {@link ToggleSwitch}. */
export interface ToggleSwitchProps {
  /** Visible label (also the accessible name). */
  label: string;
  /** Current state. */
  checked: boolean;
  /** Called with the new state. */
  onChange: (checked: boolean) => void;
  /** `data-testid` of the button. */
  testId?: string;
}

/** On/off toggle rendered as a `<button aria-pressed>` with a switch graphic; ≥44px tall. */
export function ToggleSwitch({ label, checked, onChange, testId }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      data-testid={testId}
      onClick={() => onChange(!checked)}
      className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm font-medium text-ink"
    >
      <span
        aria-hidden="true"
        className={`relative inline-block h-6 w-10 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-work' : 'bg-surface-3'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-ink transition-all ${
            checked ? 'left-[1.125rem]' : 'left-0.5'
          }`}
        />
      </span>
      {label}
    </button>
  );
}
