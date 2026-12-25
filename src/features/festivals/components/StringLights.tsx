const COLORS = ["#E5394F", "#F2C14E", "#46AD76", "#7CC0E8"];
const WIDTH = 1280;
const SWAGS = 5;
const PER_SWAG = 4;
const SWAG_W = WIDTH / SWAGS;
const TOP = 6;
const SAG = 66;

const WIRE = Array.from(
  { length: SWAGS },
  (_, i) => `Q${(i + 0.5) * SWAG_W} ${SAG} ${(i + 1) * SWAG_W} ${TOP}`,
).join("");

const BULBS = Array.from({ length: SWAGS * PER_SWAG }, (_, i) => {
  const t = ((i % PER_SWAG) + 0.5) / PER_SWAG;
  return {
    x: (Math.floor(i / PER_SWAG) + t) * SWAG_W,
    y: ((1 - t) ** 2 + t ** 2) * TOP + 2 * t * (1 - t) * SAG,
    color: COLORS[i % COLORS.length],
    delay: (i % 5) * 0.45,
  };
});

/** Swagged string lights with softly twinkling halos (still under reduced motion). */
export function StringLights({ className = "" }: { className?: string }): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} 90`}
      preserveAspectRatio="xMidYMin slice"
      className={`pointer-events-none block w-full ${className}`}
    >
      <path d={`M0 ${TOP}${WIRE}`} fill="none" stroke="#3E665A" strokeWidth="2" />
      {BULBS.map((b) => (
        <g key={b.x} transform={`translate(${b.x} ${b.y})`}>
          <circle
            cy="12"
            r="19"
            fill={b.color}
            opacity="0.22"
            className="motion-safe:animate-twinkle"
            style={{ animationDelay: `${b.delay}s` }}
          />
          <rect x="-3" y="-2" width="6" height="7" rx="1" fill="#24443B" />
          <path d="M-5.5 5Q-8 15 0 22Q8 15 5.5 5Z" fill={b.color} />
          <path
            d="M-2.5 8Q-4 13 -1.5 16"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.7"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}
