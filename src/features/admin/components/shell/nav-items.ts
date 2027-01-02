import {
  Funnel,
  Globe,
  Heart,
  House,
  Loader,
  Mail,
  Paintbrush,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  path: string;
  label: string;
  short: string;
  icon: LucideIcon;
}

const item = (path: string, label: string, short: string, icon: LucideIcon): NavItem => ({
  path,
  label,
  short,
  icon,
});

const REPORTS: NavItem[] = [
  item("/admin", "Overview", "Overview", House),
  item("/admin/sources", "Where people come from", "Sources", Globe),
  item("/admin/likes", "What people like", "Likes", Heart),
  item("/admin/journey", "Where people stop", "Stops", Funnel),
];

export const MANAGE_ITEMS: NavItem[] = [
  item("/admin/festivals", "Festivals", "Festivals", Sparkles),
  item("/admin/wishes", "Wishes and people", "Wishes", Mail),
  item("/admin/branding", "Branding", "Branding", Paintbrush),
];

export const SIDE_ITEMS: NavItem[] = [...REPORTS, ...MANAGE_ITEMS];

/** The bottom bar: the reports, then "Manage" for the other three pages. */
export const BAR_ITEMS: NavItem[] = [
  ...REPORTS,
  item("/admin/festivals", "Manage", "Manage", Loader),
];
