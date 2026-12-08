import { useCallback, useMemo, useRef } from 'react';
import type { ExerciseId } from '@/types';
import { testIds } from '@/testing/testIds';
import { ANIMATIONS } from './animations';
import { FigureScenery } from './FigureProps';
import { HEAD_R, buildGeometry, type FigureGeometry } from './geometry';
import { sampleAnimation, staticPose } from './interpolate';
import { RIG } from './rig';
import { useFigureLoop, usePrefersReducedMotion } from './useFigureLoop';
import type { FigureAnimation } from './types';

/** Default colour of bands. */
export const DEFAULT_BAND_COLOR = '#f97316';

/** Props of {@link ExerciseFigure}. */
export interface ExerciseFigureProps {
  /** Exercise to demonstrate. */
  exerciseId: ExerciseId;
  /** Rendered width and height in CSS pixels (square). Default 160. */
  size?: number;
  /** Play the loop. When false (or reduced motion), shows a static key pose. Default true. */
  animate?: boolean;
  /** Extra classes for the root `<svg>`. */
  className?: string;
  /** Accessible label; defaults to the exercise id. */
  title?: string;
  /** Colour of the resistance band(s). Default orange `#f97316`. */
  bandColor?: string;
  /** Playback rate (1 = normal, 0.5 = half speed). Default 1. */
  speed?: number;
  /**
   * Show this keyframe (index into the animation's keyframes, clamped) statically instead of the
   * default key pose; implies no animation. For review pages.
   */
  frame?: number;
}

/** Opacity of far-side limbs in side view. */
const FAR_OPACITY = 0.42;

/** Writes a geometry into the live SVG elements (no React re-render). */
function applyGeometry(svg: SVGSVGElement, g: FigureGeometry): void {
  const parts = svg.querySelectorAll<SVGElement>('[data-part]');
  parts.forEach((el) => {
    const part = el.dataset.part ?? '';
    switch (part) {
      case 'armFar':
      case 'legFar':
      case 'torso':
      case 'legNear':
      case 'armNear':
        el.setAttribute('d', g[part]);
        break;
      case 'head':
        el.setAttribute('cx', g.head.x.toFixed(1));
        el.setAttribute('cy', g.head.y.toFixed(1));
        break;
      case 'bar':
        if (g.bar) {
          el.setAttribute('cx', g.bar.x.toFixed(1));
          el.setAttribute('cy', g.bar.y.toFixed(1));
        }
        break;
      default:
        if (part.startsWith('band-')) {
          const d = g.bands[Number(part.slice(5))];
          if (d) el.setAttribute('d', d);
        }
    }
  });
}

/** The SVG for one animation; remounted (keyed) when the exercise changes. */
function FigureSvg({
  exerciseId,
  anim,
  size,
  animate,
  className,
  title,
  bandColor,
  speed,
  frame,
}: Required<Omit<ExerciseFigureProps, 'className' | 'title' | 'frame'>> & {
  frame: number | undefined;
  anim: FigureAnimation;
  className: string | undefined;
  title: string | undefined;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const reduced = usePrefersReducedMotion();
  const still = useMemo(() => {
    const kf =
      frame === undefined
        ? undefined
        : anim.keyframes[Math.min(Math.max(0, frame), anim.keyframes.length - 1)];
    return buildGeometry(anim, kf ? kf.pose : staticPose(anim));
  }, [anim, frame]);
  const sideView = anim.view === 'side';

  const onFrame = useCallback(
    (t: number) => {
      const svg = svgRef.current;
      if (svg) applyGeometry(svg, buildGeometry(anim, sampleAnimation(anim, t)));
    },
    [anim],
  );
  const onStop = useCallback(() => {
    const svg = svgRef.current;
    if (svg) applyGeometry(svg, still);
  }, [still]);
  useFigureLoop(svgRef, {
    active: animate && !reduced && frame === undefined,
    speed,
    onFrame,
    onStop,
  });

  const bands = still.bands.map((d, i) => (
    <path
      key={i}
      data-part={`band-${i}`}
      d={d}
      fill="none"
      stroke={bandColor}
      strokeWidth={anim.bands?.[i]?.width ?? 3}
    />
  ));
  const limb = { fill: 'none', stroke: 'currentColor', strokeWidth: RIG.stroke } as const;
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={title ?? exerciseId}
      className={className}
      data-testid={testIds.figure.root(exerciseId)}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <title>{title ?? exerciseId}</title>
      <FigureScenery view={anim.view} props={anim.props ?? []} bandColor={bandColor} />
      <g opacity={sideView ? FAR_OPACITY : 1}>
        <path data-part="armFar" d={still.armFar} {...limb} />
        <path data-part="legFar" d={still.legFar} {...limb} />
      </g>
      {sideView && bands}
      <path data-part="torso" d={still.torso} {...limb} />
      <circle data-part="head" cx={still.head.x} cy={still.head.y} r={HEAD_R} fill="currentColor" />
      <path data-part="legNear" d={still.legNear} {...limb} />
      <path data-part="armNear" d={still.armNear} {...limb} />
      {!sideView && bands}
      {still.bar && (
        <circle
          data-part="bar"
          cx={still.bar.x}
          cy={still.bar.y}
          r={5}
          fill="var(--color-surface, #0f172a)"
          stroke="currentColor"
          strokeOpacity={0.75}
          strokeWidth={3.5}
        />
      )}
    </svg>
  );
}

/**
 * Looping stick-figure demo of an exercise (SVG, follows `currentColor`).
 *
 * Animates with `requestAnimationFrame` only while on screen, `animate` is true and the user has
 * not asked for reduced motion; otherwise shows the animation's most informative key pose.
 */
export function ExerciseFigure({
  exerciseId,
  size = 160,
  animate = true,
  className,
  title,
  bandColor = DEFAULT_BAND_COLOR,
  speed = 1,
  frame,
}: ExerciseFigureProps) {
  return (
    <FigureSvg
      key={exerciseId}
      exerciseId={exerciseId}
      anim={ANIMATIONS[exerciseId]}
      size={size}
      animate={animate}
      className={className}
      title={title}
      bandColor={bandColor}
      speed={speed}
      frame={frame}
    />
  );
}
