import {
  BENCH_TOP_Y,
  BENCH_X,
  CHAIR_DEPTH,
  CHAIR_SEAT_Y,
  CHAIR_X,
  DOOR_ANCHOR_Y,
  DOOR_TOP_Y,
  DOOR_X,
  doorAnchor,
  PROP_GROUND_Y as G,
} from './props';
import type { FigureView, PropSpec } from './types';

/** Muted ink for scenery. */
const MUTED = { stroke: 'currentColor', strokeOpacity: 0.35, fill: 'none' } as const;
/** Faint fill for solid scenery. */
const SOLID = {
  fill: 'currentColor',
  fillOpacity: 0.12,
  stroke: 'currentColor',
  strokeOpacity: 0.3,
} as const;

/** Props of {@link FigureScenery}. */
export interface FigureSceneryProps {
  /** Camera of the animation (top view has no ground line). */
  view: FigureView;
  /** Scenery to draw. */
  props: readonly PropSpec[];
  /** Colour of the door-anchor strap. */
  bandColor: string;
}

/** One prop. */
function Prop({ spec, bandColor }: { spec: PropSpec; bandColor: string }) {
  switch (spec.id) {
    case 'mat':
      return <rect x={12} y={G - 4} width={176} height={4} rx={2} {...SOLID} strokeWidth={1} />;
    case 'matTop':
      return (
        <rect
          x={18}
          y={10}
          width={164}
          height={180}
          rx={10}
          {...SOLID}
          fillOpacity={0.07}
          strokeWidth={1.5}
        />
      );
    case 'door': {
      const x = spec.x ?? DOOR_X;
      const y = spec.y ?? DOOR_ANCHOR_Y;
      const anchor = doorAnchor(y, x < 100 ? 'left' : 'right');
      return (
        <g>
          <rect
            x={x - 3}
            y={DOOR_TOP_Y}
            width={6}
            height={G - DOOR_TOP_Y}
            {...SOLID}
            strokeWidth={1.5}
          />
          <path
            d={`M${x} ${y - 7} L${anchor.x} ${anchor.y}`}
            stroke={bandColor}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={anchor.x} cy={anchor.y} r={2.5} fill={bandColor} />
        </g>
      );
    }
    case 'doorJamb': {
      const x = spec.x ?? 24;
      return <rect x={x - 4} y={14} width={8} height={G - 14} {...SOLID} strokeWidth={1.5} />;
    }
    case 'wall': {
      const x = spec.x ?? 160;
      return <rect x={x} y={6} width={206 - x} height={G - 6} {...SOLID} strokeWidth={1.5} />;
    }
    case 'chair': {
      const x = spec.x ?? CHAIR_X;
      const y = spec.y ?? CHAIR_SEAT_Y;
      return (
        <path
          d={`M${x} ${y - 44} L${x} ${G} M${x} ${y} L${x + CHAIR_DEPTH} ${y} M${x + CHAIR_DEPTH - 2} ${y} L${x + CHAIR_DEPTH - 2} ${G}`}
          {...MUTED}
          strokeWidth={3}
          strokeLinecap="round"
        />
      );
    }
    case 'bench': {
      const x = spec.x ?? BENCH_X;
      const y = spec.y ?? BENCH_TOP_Y;
      return (
        <rect
          x={x}
          y={y}
          width={spec.w ?? 200 - x + 6}
          height={G - y}
          rx={4}
          {...SOLID}
          strokeWidth={1.5}
        />
      );
    }
  }
}

/** Ground line plus the animation's props, drawn behind the figure. */
export function FigureScenery({ view, props, bandColor }: FigureSceneryProps) {
  return (
    <g aria-hidden="true">
      {props.map((p, i) => (
        <Prop key={`${p.id}-${i}`} spec={p} bandColor={bandColor} />
      ))}
      {view !== 'top' && (
        <line
          x1={6}
          x2={194}
          y1={G + 1}
          y2={G + 1}
          {...MUTED}
          strokeWidth={2}
          strokeLinecap="round"
        />
      )}
    </g>
  );
}
