interface SnowflakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  spinDeg: number;
  opacity: number;
}

const SNOWFLAKES: SnowflakeSpec[] = [
  { id: 1, leftPct: 3, sizePx: 13, durationSec: 12.5, delaySec: -2.4, swayPx: 22, spinDeg: 180, opacity: 0.78 },
  { id: 2, leftPct: 8, sizePx: 10, durationSec: 15.2, delaySec: -9.1, swayPx: -24, spinDeg: -140, opacity: 0.65 },
  { id: 3, leftPct: 12, sizePx: 14, durationSec: 11.4, delaySec: -5.3, swayPx: 18, spinDeg: 210, opacity: 0.8 },
  { id: 4, leftPct: 17, sizePx: 11, durationSec: 16.8, delaySec: -12.0, swayPx: -18, spinDeg: -180, opacity: 0.68 },
  { id: 5, leftPct: 22, sizePx: 15, durationSec: 13.6, delaySec: -1.8, swayPx: 24, spinDeg: 160, opacity: 0.72 },
  { id: 6, leftPct: 27, sizePx: 10, durationSec: 10.9, delaySec: -7.5, swayPx: -16, spinDeg: 190, opacity: 0.76 },
  { id: 7, leftPct: 32, sizePx: 13, durationSec: 14.4, delaySec: -4.2, swayPx: 26, spinDeg: -200, opacity: 0.7 },
  { id: 8, leftPct: 37, sizePx: 11, durationSec: 12.8, delaySec: -10.6, swayPx: -20, spinDeg: 150, opacity: 0.74 },
  { id: 9, leftPct: 42, sizePx: 16, durationSec: 17.5, delaySec: -6.4, swayPx: 18, spinDeg: -160, opacity: 0.64 },
  { id: 10, leftPct: 47, sizePx: 10, durationSec: 11.2, delaySec: -3.0, swayPx: -15, spinDeg: 220, opacity: 0.82 },
  { id: 11, leftPct: 52, sizePx: 14, durationSec: 14.9, delaySec: -13.1, swayPx: 22, spinDeg: -190, opacity: 0.7 },
  { id: 12, leftPct: 57, sizePx: 11, durationSec: 12.1, delaySec: -8.3, swayPx: -22, spinDeg: 170, opacity: 0.75 },
  { id: 13, leftPct: 62, sizePx: 15, durationSec: 15.8, delaySec: -0.9, swayPx: 16, spinDeg: -150, opacity: 0.66 },
  { id: 14, leftPct: 67, sizePx: 10, durationSec: 10.6, delaySec: -6.9, swayPx: -14, spinDeg: 200, opacity: 0.78 },
  { id: 15, leftPct: 72, sizePx: 13, durationSec: 13.3, delaySec: -11.4, swayPx: 20, spinDeg: -175, opacity: 0.72 },
  { id: 16, leftPct: 77, sizePx: 15, durationSec: 16.4, delaySec: -4.7, swayPx: -24, spinDeg: 165, opacity: 0.66 },
  { id: 17, leftPct: 82, sizePx: 11, durationSec: 12.0, delaySec: -9.8, swayPx: 18, spinDeg: -210, opacity: 0.76 },
  { id: 18, leftPct: 87, sizePx: 14, durationSec: 14.1, delaySec: -2.1, swayPx: -19, spinDeg: 185, opacity: 0.72 },
  { id: 19, leftPct: 92, sizePx: 10, durationSec: 11.7, delaySec: -7.9, swayPx: 15, spinDeg: -165, opacity: 0.78 },
  { id: 20, leftPct: 96, sizePx: 13, durationSec: 15.4, delaySec: -14.2, swayPx: -20, spinDeg: 195, opacity: 0.68 },
  { id: 21, leftPct: 15, sizePx: 12, durationSec: 13.9, delaySec: -14.8, swayPx: 20, spinDeg: -180, opacity: 0.7 },
  { id: 22, leftPct: 45, sizePx: 12, durationSec: 14.6, delaySec: -7.2, swayPx: -18, spinDeg: 175, opacity: 0.7 },
  { id: 23, leftPct: 69, sizePx: 12, durationSec: 12.3, delaySec: -1.3, swayPx: 16, spinDeg: -195, opacity: 0.74 },
  { id: 24, leftPct: 89, sizePx: 13, durationSec: 15.0, delaySec: -11.9, swayPx: -16, spinDeg: 160, opacity: 0.68 },
];

export function WinterSnowfall() {
  return (
    <div
      aria-hidden="true"
      className="winter-snow-layer pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="winter-snowflake-crystal"
          style={
            {
              left: `${flake.leftPct}%`,
              width: `${flake.sizePx}px`,
              height: `${flake.sizePx}px`,
              '--snow-duration': `${flake.durationSec}s`,
              '--snow-delay': `${flake.delaySec}s`,
              '--snow-sway': `${flake.swayPx}px`,
              '--snow-spin': `${flake.spinDeg}deg`,
              '--snow-opacity': String(flake.opacity),
            } as React.CSSProperties
          }
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-full w-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="3.34" y1="7" x2="20.66" y2="17" />
              <line x1="20.66" y1="7" x2="3.34" y2="17" />
              <polyline points="9.5 4.5 12 7 14.5 4.5" />
              <polyline points="9.5 19.5 12 17 14.5 19.5" />
              <polyline points="4.6 9.8 7.8 9.6 7.1 6.4" />
              <polyline points="19.4 14.2 16.2 14.4 16.9 17.6" />
              <polyline points="16.9 6.4 16.2 9.6 19.4 9.8" />
              <polyline points="7.1 17.6 7.8 14.4 4.6 14.2" />
            </g>
          </svg>
        </span>
      ))}
    </div>
  );
}
