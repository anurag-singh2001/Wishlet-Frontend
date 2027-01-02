import React from "react";
import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";

interface PanelProps {
  title: string;
  note?: string;
  className?: string;
  children: React.ReactNode;
}

export function Panel({ title, note, className, children }: PanelProps): React.ReactElement {
  return (
    <Card as="section" className={cn("min-w-0", className)}>
      <h2 className="font-display text-[18px] font-extrabold text-ink">{title}</h2>
      {note && <p className="mt-1 text-sm text-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </Card>
  );
}
