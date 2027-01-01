"use client";

import { useEffect } from "react";
import { insights } from "@/lib/insights";

/** Sits outside `AuthGate`, so wanting the maker counts even when sign-in comes first. */
export function MakerWanted(): null {
  useEffect(() => {
    insights.makerWanted();
  }, []);
  return null;
}
