import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { testIds } from '@/testing/testIds';
import { TimerPanel, type TimerPanelProps } from './TimerPanel';

function setup(overrides: Partial<TimerPanelProps> = {}) {
  const props: TimerPanelProps = {
    kind: 'rest',
    remainingMs: 65_000,
    durationMs: 90_000,
    paused: false,
    onMinus: vi.fn(),
    onPlus: vi.fn(),
    onPause: vi.fn(),
    onResume: vi.fn(),
    onSkip: vi.fn(),
    ...overrides,
  };
  render(<TimerPanel {...props} />);
  return props;
}

describe('TimerPanel', () => {
  it('shows the remaining time in a timer region and wires buttons', async () => {
    const user = userEvent.setup();
    const props = setup();
    expect(screen.getByRole('timer')).toHaveTextContent('1:05');
    expect(screen.getByRole('timer')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByTestId(testIds.timer.kind)).toHaveTextContent('Rest');
    await user.click(screen.getByTestId(testIds.timer.minus));
    await user.click(screen.getByTestId(testIds.timer.plus));
    await user.click(screen.getByTestId(testIds.timer.pause));
    await user.click(screen.getByTestId(testIds.timer.skip));
    expect(props.onMinus).toHaveBeenCalledOnce();
    expect(props.onPlus).toHaveBeenCalledOnce();
    expect(props.onPause).toHaveBeenCalledOnce();
    expect(props.onSkip).toHaveBeenCalledOnce();
    expect(screen.queryByTestId(testIds.timer.resume)).not.toBeInTheDocument();
  });

  it('shows Resume while paused', async () => {
    const user = userEvent.setup();
    const props = setup({ paused: true, kind: 'work' });
    await user.click(screen.getByRole('button', { name: 'Resume' }));
    expect(props.onResume).toHaveBeenCalledOnce();
    expect(screen.getByTestId(testIds.timer.kind)).toHaveTextContent('Work');
  });
});
