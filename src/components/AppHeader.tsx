import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { testIds } from '@/testing/testIds';
import { LangToggle } from './LangToggle';

/** Props of {@link AppHeader}. */
export interface AppHeaderProps {
  /** Screen title. */
  title: ReactNode;
  /** When set, shows a back button linking to this in-app path (use `paths.*`). */
  backTo?: string;
  /** Accessible name of the back button. Default "Back". */
  backLabel?: string;
  /**
   * When set, the back button calls this instead of navigating (e.g. to confirm first).
   * `backTo` must still be set for the button to render.
   */
  onBack?: () => void;
}

/** Sticky top bar: optional back button, title, global language toggle. Respects the safe area. */
export function AppHeader({ title, backTo, backLabel = 'Back', onBack }: AppHeaderProps) {
  return (
    <header
      data-testid={testIds.app.header}
      className="sticky top-0 z-20 border-b border-surface-3 bg-surface/95 backdrop-blur"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="mx-auto flex min-h-14 max-w-5xl items-center gap-2 px-2">
        {backTo !== undefined && (
          <Link
            to={backTo}
            onClick={
              onBack
                ? (e) => {
                    e.preventDefault();
                    onBack();
                  }
                : undefined
            }
            aria-label={backLabel}
            data-testid={testIds.app.backButton}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-2xl text-ink hover:bg-surface-2"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </Link>
        )}
        <h1 data-testid={testIds.app.title} className={`min-w-0 flex-1 truncate text-lg font-bold ${backTo === undefined ? 'pl-2' : ''}`}>
          {title}
        </h1>
        <LangToggle className="shrink-0" />
      </div>
    </header>
  );
}
