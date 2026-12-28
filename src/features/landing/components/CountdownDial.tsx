const TICKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  const r = i % 3 === 0 ? 40 : 43;
  const at = (d: number): string =>
    `${(60 + Math.sin(a) * d).toFixed(1)} ${(60 - Math.cos(a) * d).toFixed(1)}`;
  return `M${at(r)}L${at(47)}`;
}).join("");
const RING = 2 * Math.PI * 54;

/** Numbered midnight dial; its gold ring fills up as the steps go by. */
export function CountdownDial({ step, of }: { step: number; of: number }): React.JSX.Element {
  const done = step / of;
  return (
    <svg
      viewBox="0 0 120 120"
      width="120"
      height="120"
      className="h-[84px] w-[84px] flex-none overflow-visible md:h-[120px] md:w-[120px]"
      role="img"
      aria-label={`Step ${step}`}
    >
      <circle cx="60" cy="60" r="54" fill="var(--color-brand)" stroke="#E4DDC8" strokeWidth="9" />
      <circle
        cx="60"
        cy="60"
        r="54"
        fill="none"
        stroke="var(--color-sunshine)"
        strokeWidth="9"
        strokeLinecap={done < 1 ? "round" : "butt"}
        strokeDasharray={`${RING * done} ${RING}`}
        transform="rotate(-90 60 60)"
      />
      <path d={TICKS} stroke="#FFE9B8" strokeWidth="2.4" strokeLinecap="round" />
      {/* Bead where the hand has reached. */}
      <g transform={`rotate(${done * 360} 60 60)`}>
        <circle cx="60" cy="6" r="6" fill="#FFF6DC" stroke="#B98324" strokeWidth="2.5" />
      </g>
      <text
        x="60"
        y="75"
        textAnchor="middle"
        fontSize="44"
        fill="#fff"
        className="font-display font-extrabold"
      >
        {step}
      </text>
    </svg>
  );
}
