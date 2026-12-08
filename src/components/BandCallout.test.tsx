import { render, screen, within } from '@testing-library/react';
import { BANDS } from '@/data';
import { testIds } from '@/testing/testIds';
import { BandCallout } from './BandCallout';
import { BandChip } from './BandChip';

describe('BandCallout', () => {
  it('renders a single band with a big swatch and a text description', () => {
    render(<BandCallout equipment={[[{ kind: 'band', levels: [2] }, { kind: 'column' }]]} />);
    const card = screen.getByTestId(testIds.equipment.bandCallout);
    expect(card).toHaveAccessibleName(/^Band: Level 2/);
    expect(within(card).getByText('Band')).toBeInTheDocument();
    const chip = within(card).getByTestId(testIds.equipment.bandChip(2));
    expect(chip).toHaveTextContent('2');
    expect(chip.className).toMatch(/h-14/);
    expect(card).toHaveTextContent('Level 2 · Black · 7–16 kg');
    expect(card).toHaveTextContent('with Column');
  });

  it('uses 48px swatches at size md', () => {
    render(<BandCallout equipment={[[{ kind: 'band', levels: [5] }]]} size="md" testId="bc" />);
    expect(within(screen.getByTestId('bc')).getByTestId(testIds.equipment.bandChip(5)).className).toMatch(/h-12/);
  });

  it('renders a range as two swatches with a dash', () => {
    render(<BandCallout equipment={[[{ kind: 'band', levels: [3, 4] }]]} />);
    const card = screen.getByTestId(testIds.equipment.bandCallout);
    expect(within(card).getByTestId(testIds.equipment.bandChip(3))).toBeInTheDocument();
    expect(within(card).getByTestId(testIds.equipment.bandChip(4))).toBeInTheDocument();
    expect(card).toHaveTextContent('3–4');
    expect(card).toHaveTextContent('Level 3–4 · pick one');
  });

  it('renders combined bands as one segmented pill labelled "5 + 3 together"', () => {
    render(<BandCallout equipment={[[{ kind: 'band', levels: [5, 3], combined: true }]]} />);
    const card = screen.getByTestId(testIds.equipment.bandCallout);
    const pill = within(card).getByRole('group', { name: 'Bands 5 + 3 together' });
    expect(within(pill).getByTestId(testIds.equipment.bandChip(5))).toBeInTheDocument();
    expect(within(pill).getByTestId(testIds.equipment.bandChip(3))).toBeInTheDocument();
    expect(pill).toHaveTextContent('5+3');
    expect(card).toHaveTextContent('5 + 3 together');
  });

  it('separates alternatives with "or", including non-band ones', () => {
    render(
      <BandCallout
        equipment={[
          [{ kind: 'band', levels: [5] }],
          [{ kind: 'band', levels: [4, 2], combined: true }],
          [{ kind: 'bodyweight' }],
        ]}
      />,
    );
    const card = screen.getByTestId(testIds.equipment.bandCallout);
    expect(card).toHaveTextContent(/Level 5 · .*or.*4 \+ 2 together.*or Bodyweight/);
    expect(card).toHaveAccessibleName(/^Band: Level 5 · .*very heavy, or 4 \+ 2 together$/);
  });

  it('renders nothing when no band is involved', () => {
    const { container } = render(<BandCallout equipment={[[{ kind: 'bodyweight' }, { kind: 'mat' }]]} />);
    expect(container).toBeEmptyDOMElement();
    const { container: empty } = render(<BandCallout equipment={[]} />);
    expect(empty).toBeEmptyDOMElement();
  });
});

describe('BandChip contrast ring', () => {
  it('gives the black band a light 2px ring and marks it dark', () => {
    render(<BandChip level={2} />);
    const chip = screen.getByTestId(testIds.equipment.bandChip(2));
    expect(chip).toHaveAttribute('data-dark', 'true');
    expect(chip.style.boxShadow).toMatch(/0px 0px 0px 2px|0 0 0 2px/);
    expect(chip.className).toMatch(/h-8/);
  });

  it('keeps a subtle 1px ring on bright bands', () => {
    render(<BandChip level={1} />);
    const chip = screen.getByTestId(testIds.equipment.bandChip(1));
    expect(chip).not.toHaveAttribute('data-dark');
    expect(chip.style.boxShadow).toMatch(/0px 0px 0px 1px|0 0 0 1px/);
    expect(BANDS[1].color).toBeTruthy();
  });
});
