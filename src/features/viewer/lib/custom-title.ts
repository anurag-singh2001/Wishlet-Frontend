import { toSafeTheme } from "@/features/templates/custom/theme";

/** Link preview title of a "Make your own" wish, in the style of the fixed occasions. */
export function customLinkTitle(theme: unknown, recipientName: string): string {
  return `✨ ${toSafeTheme(theme).title} · For ${recipientName}`;
}
