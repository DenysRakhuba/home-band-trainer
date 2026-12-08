import { render, screen } from '@testing-library/react';
import { testIds } from '@/testing/testIds';
import { ExerciseFigure } from './ExerciseFigure';
import FigureGallery from './FigureGallery';

function mockReducedMotion(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

describe('ExerciseFigure', () => {
  let raf: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    raf = vi.fn(() => 1);
    vi.stubGlobal('requestAnimationFrame', raf);
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders an svg with the test id and an accessible label', () => {
    mockReducedMotion(false);
    render(<ExerciseFigure exerciseId="face-pull" title="Face pull" size={120} />);
    const svg = screen.getByTestId(testIds.figure.root('face-pull'));
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(svg).toHaveAttribute('role', 'img');
    expect(svg).toHaveAttribute('width', '120');
    expect(screen.getByRole('img', { name: 'Face pull' })).toBe(svg);
    expect(svg.querySelector('[data-part="band-0"]')).toHaveAttribute('stroke', '#f97316');
  });

  it('defaults the label to the exercise id and accepts a band colour', () => {
    mockReducedMotion(false);
    render(<ExerciseFigure exerciseId="band-squat" bandColor="red" animate={false} />);
    const svg = screen.getByRole('img', { name: 'band-squat' });
    expect(svg.querySelector('[data-part="band-0"]')).toHaveAttribute('stroke', 'red');
  });

  it('starts a requestAnimationFrame loop when animating', () => {
    mockReducedMotion(false);
    render(<ExerciseFigure exerciseId="push-up" />);
    expect(raf).toHaveBeenCalled();
  });

  it('does not start a loop with prefers-reduced-motion', () => {
    mockReducedMotion(true);
    render(<ExerciseFigure exerciseId="push-up" />);
    expect(raf).not.toHaveBeenCalled();
  });

  it('does not start a loop when animate is false or a frame is pinned', () => {
    mockReducedMotion(false);
    render(
      <>
        <ExerciseFigure exerciseId="plank" animate={false} />
        <ExerciseFigure exerciseId="bird-dog" frame={0} />
      </>,
    );
    expect(raf).not.toHaveBeenCalled();
  });

  it('updates the drawing in place on each frame', () => {
    mockReducedMotion(false);
    render(<ExerciseFigure exerciseId="bodyweight-squat" />);
    const svg = screen.getByTestId(testIds.figure.root('bodyweight-squat'));
    const tick = raf.mock.calls[0]?.[0] as FrameRequestCallback;
    tick(0);
    const before = svg.querySelector('[data-part="legNear"]')?.getAttribute('d');
    const next = raf.mock.calls[1]?.[0] as FrameRequestCallback;
    next(1300);
    expect(svg.querySelector('[data-part="legNear"]')?.getAttribute('d')).not.toBe(before);
  });
});

describe('FigureGallery', () => {
  it('renders every figure', () => {
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 1),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    render(<FigureGallery />);
    expect(screen.getByTestId(testIds.figure.gallery)).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(45);
    vi.unstubAllGlobals();
  });
});
