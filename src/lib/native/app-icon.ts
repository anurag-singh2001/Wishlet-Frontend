import { Capacitor, registerPlugin } from "@capacitor/core";
import { getFestivalPack } from "@/features/festivals/registry";

interface AppIconPlugin {
  setIcon(options: { name: string }): Promise<void>;
  getIcon(): Promise<{ name: string }>;
  setSplash(options: { name: string }): Promise<void>;
  queueIcon(options: { name: string }): Promise<void>;
}

const AppIcon = registerPlugin<AppIconPlugin>("AppIcon");

const DEFAULT_ICON = "Default";

// Wave-1 festival id -> launcher alias suffix, for festivals whose pack isn't built yet.
// A pack's own `appIconAlias` wins when it exists.
const WAVE1_ALIASES: Record<string, string> = {
  diwali: "Diwali",
  christmas: "Christmas",
  newyear: "Newyear",
  lohri: "Lohri",
  sankranti: "Sankranti",
  republicday: "Republicday",
  holi: "Holi",
  eid: "Eid",
};

/** Launcher alias suffix for the live festival ("Default" when none or unknown). */
export function iconAliasFor(festivalId: string | null | undefined): string {
  if (!festivalId) return DEFAULT_ICON;
  const pack = getFestivalPack(festivalId);
  if (pack) return pack.appIconAlias;
  return Object.prototype.hasOwnProperty.call(WAVE1_ALIASES, festivalId)
    ? WAVE1_ALIASES[festivalId]
    : DEFAULT_ICON;
}

/**
 * Android app only, while the app is open: theme the launch screen of the next start and leave
 * the icon with the native side, which switches it as the app leaves the screen. Safe on old APKs
 * without a method (the call throws and is swallowed). No-op on the web.
 */
export async function prepareAppIcon(name: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await AppIcon.setSplash({ name });
  } catch {
    // old APK or Android 11 and older: the launch screen stays purple
  }
  try {
    await AppIcon.queueIcon({ name });
  } catch {
    // APK 1.0.10 and older: syncAppIcon does the switch
  }
}

/** Android app only: switch the home-screen icon now if it differs. For APKs without queueIcon. */
export async function syncAppIcon(name: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { name: current } = await AppIcon.getIcon();
    if (current !== name) await AppIcon.setIcon({ name });
  } catch {
    // plugin missing (old APK) or switch failed
  }
}
