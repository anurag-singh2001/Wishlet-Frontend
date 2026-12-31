import React from "react";

export const TABS = ["Mood", "Colours", "Effect", "Font", "Extras"] as const;
export type Tab = (typeof TABS)[number];

export const tabId = (tab: Tab): string => `b-tab-${tab.toLowerCase()}`;
export const PANEL_ID = "b-look-panel";

interface CustomiseTabsProps {
  value: Tab;
  onChange: (tab: Tab) => void;
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

export function CustomiseTabs({ value, onChange }: CustomiseTabsProps): React.ReactElement {
  const onKeyDown = (e: React.KeyboardEvent): void => {
    const step = STEP[e.key];
    if (!step) return;
    e.preventDefault();
    const next = TABS[(TABS.indexOf(value) + step + TABS.length) % TABS.length];
    onChange(next);
    document.getElementById(tabId(next))?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label="Look"
      onKeyDown={onKeyDown}
      className="flex border-b border-hairline"
    >
      {TABS.map((tab) => (
        <button
          key={tab}
          id={tabId(tab)}
          type="button"
          role="tab"
          aria-selected={tab === value}
          aria-controls={PANEL_ID}
          tabIndex={tab === value ? 0 : -1}
          onClick={() => onChange(tab)}
          className={`-mb-px min-h-11 flex-1 border-b-[3px] text-sm font-bold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand ${
            tab === value ? "border-brand text-brand" : "border-transparent text-muted"
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
