"use client";

import React from "react";
import { useAuth } from "@/features/auth/use-auth";

interface PreviewLinkProps {
  /** Site path to open, such as `/w/abc`. */
  href: string;
  /** Used inside the Android app, when it differs. */
  appHref?: string;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}

/**
 * A new tab on the web. The Android app has no tabs, so it opens in place with a full page
 * load (a festival preview is read on load), and Back returns to the admin.
 */
export function PreviewLink({
  href,
  appHref,
  className,
  onClick,
  children,
}: PreviewLinkProps): React.ReactElement {
  const { native } = useAuth();
  return (
    <a
      href={native ? (appHref ?? href) : href}
      target={native ? undefined : "_blank"}
      rel="noopener noreferrer"
      className={className}
      onClick={onClick}
    >
      {children}
    </a>
  );
}
