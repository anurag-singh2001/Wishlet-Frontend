"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/use-auth";
import { insights } from "@/lib/insights";

/** Starts the visit, keeps it alive, sends what is waiting and leaves admins out. */
export function InsightsProvider(): null {
  const pathname = usePathname();
  const { status, user } = useAuth();
  const isAdmin = user?.isAdmin;

  useEffect(() => {
    insights.touch();
  }, [pathname]);

  useEffect(() => {
    if (isAdmin === true) insights.optOut();
    else if (status === "signedOut") insights.signedOut();
    else if (status === "signedIn") {
      if (isAdmin === false) insights.release();
      else insights.hold();
    }
  }, [status, isAdmin]);

  useEffect(() => {
    const active = (): void => insights.touch();
    const visibility = (): void => {
      if (document.visibilityState === "hidden") insights.flush();
      else insights.touch();
    };
    const leave = (): void => insights.flush();
    window.addEventListener("pointerdown", active, true);
    window.addEventListener("keydown", active, true);
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("pointerdown", active, true);
      window.removeEventListener("keydown", active, true);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return null;
}
