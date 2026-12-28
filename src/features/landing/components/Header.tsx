"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Sheet } from "@/components/ui";
import { BrandLogo } from "@/features/site-config/components/BrandLogo";
import { useFestivalScene } from "@/features/festivals/components/FestivalProvider";
import { SceneCap } from "@/features/festivals/components/SceneCap";
import { StringLights } from "@/features/festivals/components/StringLights";
import { HeaderAuth, MenuAuth } from "@/features/auth/HeaderAuth";

const LINKS = [
  { href: "/#occasions", label: "Occasions" },
  { href: "/#how", label: "How it works" },
  { href: "/wishes", label: "My wishes" },
];

const LINK_CLASS =
  "inline-flex min-h-11 items-center rounded-control text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2";
const LINK_LIGHT = "text-muted hover:text-brand-deep focus-visible:outline-brand";
const LINK_DARK = "text-white/90 hover:text-white focus-visible:outline-white";

export function Header(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  // With an illustrated festival the header sits on the hero's night sky.
  const scene = useFestivalScene();
  const onDark = scene !== null;

  return (
    <header
      className={
        onDark
          ? "absolute inset-x-0 top-0 z-10 text-white"
          : "border-b border-hairline bg-ground md:border-b-0"
      }
    >
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-4 md:px-8 md:py-5">
        <Link href="/" aria-label="Home" className="rounded-control">
          <BrandLogo
            size={34}
            onDark={onDark}
            className="font-display text-[20px] font-extrabold md:text-[22px]"
          />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex md:gap-4 lg:gap-7">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`${LINK_CLASS} ${onDark ? LINK_DARK : LINK_LIGHT}`}
            >
              {l.label}
            </Link>
          ))}
          <HeaderAuth onDark={onDark} />
          <span className="relative">
            <SceneCap variant={1} height={14} snowOnly />
            <Button
              href="/build"
              size="sm"
              className={
                scene?.effect === "fireworks"
                  ? "bg-[#FFF1CC] text-brand-deep hover:bg-white active:bg-white"
                  : undefined
              }
            >
              Create a wish
            </Button>
          </span>
        </nav>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
          className={`flex h-11 w-11 items-center justify-center rounded-[12px] border focus-visible:outline-2 focus-visible:outline-offset-2 md:hidden ${
            onDark
              ? "border-white/35 bg-black/40 focus-visible:outline-white"
              : "border-hairline bg-surface focus-visible:outline-brand"
          }`}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>
      {scene && <StringLights effect={scene.effect} className="h-[46px] md:h-16" />}
      <Sheet open={open} onClose={() => setOpen(false)} title="Menu">
        <nav aria-label="Menu" className="flex flex-col gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`${LINK_CLASS} ${LINK_LIGHT} text-base`}
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-3">
            <Button href="/build" fullWidth>
              Create a wish
            </Button>
          </div>
          <MenuAuth onDone={() => setOpen(false)} />
        </nav>
      </Sheet>
    </header>
  );
}
