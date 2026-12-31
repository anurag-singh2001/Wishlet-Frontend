"use client";

import { useSearchParams } from "next/navigation";
import React from "react";
import { TemplateRenderer } from "./TemplateRenderer";

/** The `theme` query value; templates turn anything unusable into a safe theme. */
function parseTheme(raw: string | null): Record<string, unknown> {
  if (!raw) return {};
  try {
    return { theme: JSON.parse(raw) as unknown };
  } catch {
    return {};
  }
}

/** Full-screen template render for iframes (see TemplateFrame). No chrome, no tracking. */
export function PreviewClient(): React.JSX.Element {
  const sp = useSearchParams();
  const photo = sp.get("photo");
  return (
    <TemplateRenderer
      templateId={sp.get("t") ?? ""}
      props={{
        recipientName: sp.get("to") ?? "",
        senderName: sp.get("from") ?? "",
        message: sp.get("msg") ?? "",
        occasion: sp.get("occasion") ?? "birthday",
        photos: photo ? [photo] : [],
        content: parseTheme(sp.get("theme")),
        autoOpen: true,
      }}
    />
  );
}
