import type { FestivalScene } from "../types";
import { SnowCanvas } from "./SnowCanvas";

/** Glowing moon; position it with `className`. */
export function Moon({ className = "" }: { className?: string }): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className={`absolute rounded-full bg-[radial-gradient(circle_at_34%_38%,#ebddb6_9%,transparent_10%),radial-gradient(circle_at_66%_70%,#ebddb6_12%,transparent_13%),radial-gradient(circle_at_66%_28%,#ebddb6_5%,transparent_6%)] bg-[#fbf0d2] shadow-[0_0_90px_40px_rgba(255,243,207,0.28)] ${className}`}
    />
  );
}

/** Landscape, moon and snowfall behind a festive header. Parent: `relative overflow-hidden`. */
export function SceneBackdrop({
  scene,
  moonClass,
  children,
}: {
  scene: FestivalScene;
  moonClass: string;
  /** Extra layers between the landscape and the snow (e.g. a text scrim). */
  children?: React.ReactNode;
}): React.JSX.Element {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0 bg-cover bg-bottom"
        style={{ backgroundImage: `url(${scene.landscape})` }}
      />
      <Moon className={moonClass} />
      {children}
      {scene.snow && <SnowCanvas />}
    </div>
  );
}

/** Snowdrift that blends a dark scene into the page background. */
export function Drift({ className = "" }: { className?: string }): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 -bottom-px block w-full ${className}`}
    >
      <path d="M0 62Q180 6 420 44T860 40T1200 30T1440 58V120H0Z" fill="#E3ECEA" />
      <path d="M0 84Q220 28 480 66T940 58T1260 54T1440 80V121H0Z" fill="var(--color-ground)" />
    </svg>
  );
}
