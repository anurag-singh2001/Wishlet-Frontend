export interface Step {
  title: string;
  body: string;
}

// Ball colour, band colour and string length (px) for each bauble.
const BAUBLES = [
  { ball: "var(--color-brand)", band: "#F2C14E", string: 34 },
  { ball: "#1F6B52", band: "#F2C14E", string: 62 },
  { ball: "#A86F0C", band: "#FFF0C7", string: 34 },
];

function Bauble({ number }: { number: number }): React.JSX.Element {
  const { ball, band, string: len } = BAUBLES[(number - 1) % BAUBLES.length];
  return (
    <svg
      viewBox={`0 0 120 ${len + 116}`}
      width="120"
      className="h-auto w-[84px] flex-none md:w-[120px]"
      role="img"
      aria-label={`Step ${number}`}
    >
      <path d={`M60 0V${len}`} stroke="#F2C14E" strokeWidth="2" />
      <rect x="50" y={len - 4} width="20" height="13" rx="3" fill="#F2C14E" />
      <circle cx="60" cy={len + 58} r="51" fill={ball} />
      <path
        d={`M19.5 ${len + 88}Q60 ${len + 104} 100.5 ${len + 88}`}
        stroke={band}
        strokeWidth="5"
        fill="none"
      />
      <path
        d={`M26 ${len + 44}Q31 ${len + 27} 46 ${len + 19}`}
        stroke="#fff"
        strokeOpacity="0.7"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <text
        x="60"
        y={len + 72}
        textAnchor="middle"
        fontSize="42"
        fill="#fff"
        className="font-display font-extrabold"
      >
        {number}
      </text>
    </svg>
  );
}

/** The how-it-works steps as numbered baubles hanging from one gold wire. */
export function FestiveSteps({ steps }: { steps: Step[] }): React.JSX.Element {
  return (
    <div>
      <div aria-hidden="true" className="hidden h-1 rounded-full bg-sunshine md:block" />
      <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4 md:flex-col md:gap-5">
            <Bauble number={i + 1} />
            <div className="flex flex-col gap-1.5 pt-11 md:pt-0">
              <strong className="text-lg md:text-xl">{s.title}</strong>
              <span className="text-[15px] leading-normal text-muted md:text-base md:leading-[1.55]">
                {s.body}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
