const COLORS = ["#F2C75C", "#FF5C8A", "#5CC8F2", "#9C7BFF"];

interface Bit {
  /** Position along the edge, %. */
  x: number;
  y: number;
  turn: number;
  curl?: boolean;
}

// Hand-placed so pieces gather near the corners, like confetti that has settled.
const SPRINKLES: Bit[][] = [
  [
    { x: 3, y: 6, turn: 24 },
    { x: 9, y: 2, turn: -38 },
    { x: 15, y: 5, turn: 0, curl: true },
    { x: 31, y: 4, turn: 62 },
    { x: 68, y: 3, turn: -20 },
    { x: 84, y: 5, turn: 40 },
    { x: 91, y: 1, turn: 0, curl: true },
    { x: 97, y: 7, turn: -55 },
  ],
  [
    { x: 4, y: 3, turn: 0, curl: true },
    { x: 12, y: 5, turn: -28 },
    { x: 22, y: 2, turn: 48 },
    { x: 55, y: 4, turn: 15 },
    { x: 78, y: 2, turn: -62 },
    { x: 88, y: 5, turn: 30 },
    { x: 96, y: 3, turn: -12 },
  ],
  [
    { x: 2, y: 7, turn: -45 },
    { x: 8, y: 3, turn: 18 },
    { x: 26, y: 4, turn: 70 },
    { x: 44, y: 3, turn: -15 },
    { x: 72, y: 5, turn: 0, curl: true },
    { x: 90, y: 3, turn: 52 },
    { x: 98, y: 6, turn: -30 },
  ],
];

/** Party confetti settled along the top edge of its nearest positioned parent. */
export function ConfettiCap({
  variant = 0,
  scale = 1,
}: {
  variant?: number;
  scale?: number;
}): React.JSX.Element {
  const bits = SPRINKLES[variant % SPRINKLES.length] ?? [];
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-[7px] z-[1] h-3.5 w-full overflow-visible"
    >
      {bits.map((b, i) => {
        const color = COLORS[(i + variant) % COLORS.length];
        return (
          <svg key={b.x} x={`${b.x}%`} y={b.y} className="overflow-visible">
            <g transform={`rotate(${b.turn}) scale(${scale})`}>
              {b.curl ? (
                <path
                  d="M-9 2Q-6 -6 -3 1T3 1T9 -2"
                  fill="none"
                  stroke={color}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              ) : (
                <rect x="-5" y="-2.5" width="10" height="5" rx="1.2" fill={color} />
              )}
            </g>
          </svg>
        );
      })}
    </svg>
  );
}
