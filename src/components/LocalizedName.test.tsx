import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PreferencesProvider } from '@/state/preferences';
import { LangToggle } from './LangToggle';
import { LocalizedName } from './LocalizedName';
import { testIds } from '@/testing/testIds';

const text = { en: 'Face pull', uk: 'Тяга до обличчя' };

describe('LocalizedName', () => {
  beforeEach(() => window.localStorage.clear());

  it('toggles only its own instance and resets when the global locale changes', async () => {
    const user = userEvent.setup();
    render(
      <PreferencesProvider>
        <LangToggle />
        <LocalizedName text={text} testId="a" />
        <LocalizedName text={text} testId="b" />
      </PreferencesProvider>,
    );
    const a = screen.getByTestId('a');
    const b = screen.getByTestId('b');
    expect(a).toHaveTextContent('Face pull');

    await user.click(a);
    expect(a).toHaveTextContent('Тяга до обличчя');
    expect(a).toHaveAttribute('data-locale', 'uk');
    expect(b).toHaveTextContent('Face pull');

    await user.click(a);
    expect(a).toHaveTextContent('Face pull');

    await user.click(a);
    await user.click(screen.getByTestId(testIds.app.langOption('uk')));
    expect(screen.getByTestId(testIds.app.langOption('uk'))).toHaveAttribute('aria-pressed', 'true');
    expect(a).toHaveTextContent('Тяга до обличчя');
    expect(b).toHaveTextContent('Тяга до обличчя');

    await user.click(b);
    expect(b).toHaveTextContent('Face pull');
  });

  it('is a button named by the visible text', () => {
    render(
      <PreferencesProvider initial={{ locale: 'uk' }}>
        <LocalizedName text={text} />
      </PreferencesProvider>,
    );
    expect(screen.getByRole('button', { name: /Тяга до обличчя/ })).toBeInTheDocument();
  });
});
