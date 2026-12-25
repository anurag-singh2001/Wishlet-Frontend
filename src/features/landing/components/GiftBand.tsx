import Link from "next/link";

const PAPER =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Cpath d='M16 8v16M8 16h16M10.5 10.5l11 11M21.5 10.5l-11 11' stroke='%23fff' stroke-opacity='.13' stroke-width='2'/%3E%3Ccircle cx='48' cy='48' r='3' fill='%23fff' fill-opacity='.13'/%3E%3C/svg%3E\")";

function Bow(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 130"
      className="absolute -right-4 -top-10 w-[150px] md:-top-[52px] md:right-[18px] md:w-[220px]"
    >
      <path
        d="M104 62L62 128L84 118L96 130L114 72ZM116 62L158 128L136 118L124 130L106 72Z"
        fill="#D79F2B"
      />
      <path
        d="M108 56Q70 -8 26 12Q-4 30 18 66Q48 98 108 66ZM112 56Q150 -8 194 12Q224 30 202 66Q172 98 112 66Z"
        fill="#F2C14E"
      />
      <path
        d="M104 58Q66 24 40 34Q26 44 40 58Q64 72 104 62ZM116 58Q154 24 180 34Q194 44 180 58Q156 72 116 62Z"
        fill="#B47E17"
      />
      <rect x="92" y="40" width="36" height="42" rx="11" fill="#FFD978" />
    </svg>
  );
}

/** Closing call to action as a wrapped present. */
export function GiftBand({ title, body }: { title: string; body: string }): React.JSX.Element {
  return (
    <section className="mx-auto max-w-[1200px] px-5 pb-14 pt-20 md:px-8 md:pb-[70px] md:pt-[104px]">
      <div
        className="relative rounded-[10px] bg-brand text-white shadow-[0_18px_0_-8px_#D5E1E1]"
        style={{ backgroundImage: PAPER }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-9 w-[46px] border-x-4 border-[#D79F2B] bg-[#F2C14E] md:right-[104px]"
        />
        <Bow />
        <div className="relative flex flex-col items-start gap-6 py-10 pl-6 pr-[104px] md:flex-row md:items-center md:justify-between md:py-[60px] md:pl-14 md:pr-[220px]">
          <div className="flex flex-col gap-3">
            <h2 className="max-w-[520px] font-display text-[30px] font-extrabold leading-[1.1] md:text-[42px] md:tracking-[-0.02em]">
              {title}
            </h2>
            <p className="md:text-lg">{body}</p>
          </div>
          <Link
            href="/build"
            className="flex h-14 flex-none items-center justify-center whitespace-nowrap rounded-control bg-white px-5 md:px-7 text-[17px] font-extrabold text-brand-deep hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Create a wish
          </Link>
        </div>
      </div>
    </section>
  );
}
