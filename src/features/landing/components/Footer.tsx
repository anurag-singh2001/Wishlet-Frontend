"use client";

import Link from "next/link";
import { useFestivalScene } from "@/features/festivals/components/FestivalProvider";
import { DEFAULT_FEEDBACK_URL } from "@/features/site-config/lib/branding-defaults";
import { useSiteConfig } from "@/features/site-config/hooks/use-site-config";

const LINK =
  "inline-flex min-h-11 items-center rounded-control underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

export function Footer(): React.JSX.Element {
  const { branding } = useSiteConfig();
  const scene = useFestivalScene();
  return (
    <footer
      className={scene ? undefined : "border-t border-hairline text-muted"}
      style={scene ? { background: scene.footer, color: scene.softText } : undefined}
    >
      {scene && (
        <div
          aria-hidden="true"
          className="h-[110px] bg-ground bg-cover bg-bottom md:h-[max(150px,11.8vw)]"
          style={{ backgroundImage: `url(${scene.treeline})` }}
        />
      )}
      <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-5 py-5 text-sm md:flex-row md:items-center md:justify-between md:px-8 md:py-7">
        <div className="flex flex-col md:flex-row md:gap-5">
          <a
            href={branding.feedbackUrl || DEFAULT_FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            Send feedback
          </a>
          <Link href="/privacy" className={LINK}>
            Privacy
          </Link>
        </div>
        <span>
          &copy; {new Date().getFullYear()} {branding.appName}
        </span>
      </div>
    </footer>
  );
}
