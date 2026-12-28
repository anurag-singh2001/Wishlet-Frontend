import Link from "next/link";
import { ConfettiCap } from "@/features/festivals/components/ConfettiCap";

// Confetti thrown from the popper: x, y, turn, colour, and whether it is a streamer.
const THROWN = [
  { x: 40, y: 34, turn: 20, color: "#FF5C8A" },
  { x: 84, y: 12, turn: -30, color: "#5CC8F2" },
  { x: 62, y: 74, turn: 65, color: "#F2C75C" },
  { x: 128, y: 40, turn: 10, color: "#B39BFF" },
  { x: 150, y: 8, turn: 48, color: "#F2C75C" },
  { x: 22, y: 98, turn: -18, color: "#B39BFF" },
  { x: 104, y: 92, turn: 32, color: "#FFE9B8" },
  { x: 184, y: 34, turn: -50, color: "#FF5C8A" },
  { x: 12, y: 58, turn: 80, color: "#5CC8F2" },
  { x: 176, y: 76, turn: 15, color: "#5CC8F2" },
];

function Popper(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 230"
      className="absolute -top-10 right-1 w-[128px] overflow-visible md:-top-14 md:right-8 md:w-[240px]"
    >
      <path
        d="M128 128Q96 104 106 76T80 34M140 116Q132 84 150 66T140 22M152 128Q176 104 200 110T226 84"
        fill="none"
        stroke="#F2C75C"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {THROWN.map((t, i) => (
        <g key={t.x} transform={`translate(${t.x} ${t.y})`}>
          <rect
            x="-7"
            y="-3.5"
            width="14"
            height="7"
            rx="1.5"
            fill={t.color}
            transform={`rotate(${t.turn})`}
            className="motion-safe:animate-confetti-bob"
            style={{ animationDelay: `${i * -0.37}s` }}
          />
        </g>
      ))}
      <path d="M108 170L170 108L219 217Q219 223 212 222Z" fill="#F2C75C" />
      <path d="M139 139L217 221L212 222L108 170Z" fill="#D9A23A" />
      <path
        d="M143 184L181 141M168 196L195 172"
        stroke="#FF5C8A"
        strokeWidth="8"
        strokeLinecap="butt"
      />
      <ellipse cx="139" cy="139" rx="16" ry="44" transform="rotate(45 139 139)" fill="#FFE9B8" />
      <ellipse cx="139" cy="139" rx="9" ry="34" transform="rotate(45 139 139)" fill="#8A5A17" />
    </svg>
  );
}

/** Closing call to action with a party popper going off. */
export function PopperBand({ title, body }: { title: string; body: string }): React.JSX.Element {
  return (
    <section className="mx-auto max-w-[1200px] px-5 pb-14 pt-20 md:px-8 md:pb-[70px] md:pt-[104px]">
      <div className="relative rounded-[24px] bg-brand text-white shadow-[inset_0_0_0_6px_var(--color-brand),inset_0_0_0_8px_#F2C75C]">
        <Popper />
        <div className="relative flex flex-col items-start gap-6 py-10 pl-7 pr-[112px] md:flex-row md:items-center md:justify-between md:py-[64px] md:pl-14 md:pr-[290px]">
          <div className="flex flex-col gap-3">
            <h2 className="max-w-[520px] font-display text-[30px] font-extrabold leading-[1.1] md:text-[42px] md:tracking-[-0.02em]">
              {title}
            </h2>
            <p className="md:text-lg">{body}</p>
          </div>
          <span className="relative flex-none">
            <ConfettiCap variant={1} />
            <Link
              href="/build"
              className="flex h-14 items-center justify-center whitespace-nowrap rounded-control bg-sunshine px-5 text-[17px] font-extrabold text-[#2B1B05] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:px-7"
            >
              Create a wish
            </Link>
          </span>
        </div>
      </div>
    </section>
  );
}
