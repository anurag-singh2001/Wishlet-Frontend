"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUnsaved } from "./unsaved";

type GuardedLinkProps = Omit<React.ComponentProps<typeof Link>, "href" | "onClick"> & {
  href: string;
};

/** A link that asks before it drops unsaved edits. */
export function GuardedLink({ href, ...rest }: GuardedLinkProps): React.ReactElement {
  const { dirty, ask } = useUnsaved();
  const router = useRouter();
  const pathname = usePathname();

  const onClick = (e: React.MouseEvent): void => {
    // A new tab keeps this page, and so does a link to the page itself.
    if (!dirty || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (href.split("?")[0] === pathname) return;
    e.preventDefault();
    ask(() => router.push(href));
  };

  return <Link href={href} onClick={onClick} {...rest} />;
}
