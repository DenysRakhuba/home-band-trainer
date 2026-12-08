import type { TrainingPhase } from '@/types';
import { usePreferences } from '@/state/preferences';
import { SegmentedControl, type SegmentedOption } from './SegmentedControl';

/** Props of {@link PhaseToggle}. */
export interface PhaseToggleProps {
  /** `data-testid` of the group. */
  testId: string;
  /** Builds the `data-testid` of each option from the phase. */
  optionTestId: (phase: TrainingPhase) => string;
  /** Extra classes. */
  className?: string;
}

/** Segmented "Weeks 1–2 / Week 3+" switch bound to the global training phase. */
export function PhaseToggle({ testId, optionTestId, className }: PhaseToggleProps) {
  const { trainingPhase, setTrainingPhase } = usePreferences();
  const options: SegmentedOption<TrainingPhase>[] = [
    { value: 'early', label: 'Weeks 1–2', testId: optionTestId('early') },
    { value: 'regular', label: 'Week 3+', testId: optionTestId('regular') },
  ];
  return (
    <SegmentedControl
      options={options}
      value={trainingPhase}
      onChange={setTrainingPhase}
      ariaLabel="Training phase"
      testId={testId}
      className={className}
    />
  );
}
