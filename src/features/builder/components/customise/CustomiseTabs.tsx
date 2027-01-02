import React from "react";
import { TABS, tabForKey, type Tab } from "../../lib/panel-tabs";

export const PANEL_ID = "b-look-panel";
export const tabId = (tab: Tab): string => `b-tab-${tab.toLowerCase()}`;

interface CustomiseTabsProps {
  value: Tab;
  onChange: (tab: Tab) => void;
}

export function CustomiseTabs({ value, onChange }: CustomiseTabsProps): React.ReactElement {
  const onKeyDown = (e: React.KeyboardEvent): void => {
    const next = tabForKey(value, e.key);
    if (!next) return;
    e.preventDefault();
    onChange(next);
    document.getElementById(tabId(next))?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label="Tweaks"
      onKeyDown={onKeyDown}
      className="flex flex-none border-b border-hairline px-2"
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
          className={`-mb-px min-h-[46px] min-w-11 flex-auto border-b-[3px] px-1 text-sm font-bold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand ${
            tab === value ? "border-brand text-brand" : "border-transparent text-muted"
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
