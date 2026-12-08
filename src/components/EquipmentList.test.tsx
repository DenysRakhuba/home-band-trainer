import { render, screen, within } from '@testing-library/react';
import { testIds } from '@/testing/testIds';
import { EquipmentList } from './EquipmentList';

describe('EquipmentList', () => {
  it('renders a single band chip with an accessible label', () => {
    render(<EquipmentList equipment={[[{ kind: 'band', levels: [3] }]]} testId="eq" />);
    const chip = screen.getByTestId(testIds.equipment.bandChip(3));
    expect(chip).toHaveTextContent('3');
    expect(chip).toHaveAccessibleName(/^Band level 3 \(/);
  });

  it('renders combined bands as 4+2', () => {
    render(<EquipmentList equipment={[[{ kind: 'band', levels: [4, 2], combined: true }]]} testId="eq" />);
    expect(screen.getByTestId('eq')).toHaveTextContent('4+2');
    expect(screen.getByTestId('eq')).toHaveAccessibleName('Equipment: Bands 4 + 2 combined');
  });

  it('renders a band range as 3–4', () => {
    render(<EquipmentList equipment={[[{ kind: 'band', levels: [3, 4] }]]} testId="eq" />);
    expect(screen.getByTestId('eq')).toHaveTextContent('3–4');
  });

  it('separates alternatives with "or" and labels the bar', () => {
    render(
      <EquipmentList equipment={[[{ kind: 'bar', weightKg: 7 }], [{ kind: 'band', levels: [2] }, { kind: 'column' }]]} testId="eq" />,
    );
    const root = screen.getByTestId('eq');
    expect(root).toHaveTextContent(/Bar 7 kg\s*or\s*2\s*Column/);
    expect(within(root).getByTestId(testIds.equipment.chip('bar'))).toHaveTextContent('Bar 7 kg');
    expect(within(root).getByTestId(testIds.equipment.chip('column'))).toBeInTheDocument();
  });

  it('hides the mat next to other equipment but shows it alone', () => {
    const { rerender } = render(
      <EquipmentList equipment={[[{ kind: 'bodyweight' }, { kind: 'mat' }]]} testId="eq" />,
    );
    expect(screen.queryByTestId(testIds.equipment.chip('mat'))).not.toBeInTheDocument();
    expect(screen.getByTestId(testIds.equipment.chip('bodyweight'))).toHaveTextContent('Bodyweight');
    rerender(<EquipmentList equipment={[[{ kind: 'mat' }]]} testId="eq" />);
    expect(screen.getByTestId(testIds.equipment.chip('mat'))).toHaveTextContent('Mat');
  });

  it('renders nothing for no equipment', () => {
    const { container } = render(<EquipmentList equipment={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
