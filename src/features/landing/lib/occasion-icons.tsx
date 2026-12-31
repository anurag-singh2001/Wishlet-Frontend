export interface LandingOccasion {
  id: string;
  label: string;
  bg: string;
  stroke: string;
  icon: React.ReactNode;
  /** Shown instead of the number of designs. */
  note?: string;
}

export const LANDING_OCCASIONS: LandingOccasion[] = [
  {
    id: "diwali",
    label: "Diwali",
    bg: "#FFF0D6",
    stroke: "#A04A00",
    icon: (
      <>
        <path d="M12 3c2 2.5 3 4 3 5.5a3 3 0 0 1-6 0C9 7 10 5.5 12 3z" />
        <path d="M3 13h18c-1 4.5-4.5 7-9 7s-8-2.5-9-7z" />
      </>
    ),
  },
  {
    id: "christmas",
    label: "Christmas",
    bg: "#FBE7EA",
    stroke: "#9E1028",
    icon: (
      <>
        <path d="M12 3l5 7h-3l4 6H6l4-6H7z" />
        <path d="M12 16v4" />
      </>
    ),
  },
  {
    id: "newyear",
    label: "New Year",
    bg: "#ECEBFA",
    stroke: "#2B2F77",
    icon: (
      <>
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
      </>
    ),
  },
  {
    id: "birthday",
    label: "Birthday",
    bg: "#FFF1EC",
    stroke: "#B4401F",
    icon: (
      <>
        <rect x="4" y="11" width="16" height="9" rx="2" />
        <path d="M8 11V8M12 11V6M16 11V8" />
      </>
    ),
  },
  {
    id: "anniversary",
    label: "Anniversary",
    bg: "#FDEBF3",
    stroke: "#B0285E",
    icon: (
      <>
        <circle cx="9" cy="14" r="5" />
        <circle cx="15" cy="14" r="5" />
        <path d="M9 5l3-2 3 2" />
      </>
    ),
  },
  {
    id: "thank-you",
    label: "Thank you",
    bg: "#EAF7EF",
    stroke: "#1F7A45",
    icon: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
  },
  {
    id: "congratulations",
    label: "Congratulations",
    bg: "#FFF6DC",
    stroke: "#8A5A00",
    icon: (
      <>
        <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
        <path d="M12 14v4M8 20h8M7 6H4a3 3 0 0 0 3 3M17 6h3a3 3 0 0 1-3 3" />
      </>
    ),
  },
  {
    id: "sorry",
    label: "Sorry",
    bg: "#ECEFFB",
    stroke: "#3B4A8C",
    icon: (
      <>
        <path d="M7 15a5 5 0 0 1 0-10 6 6 0 0 1 11 3 4 4 0 0 1-1 7z" />
        <path d="M9 19l-1 2M13 19l-1 2M17 19l-1 2" />
      </>
    ),
  },
  {
    id: "custom",
    label: "Make your own",
    bg: "#F3EEFF",
    stroke: "#6D28D9",
    note: "Your own look",
    icon: (
      <>
        <path d="M4 20L15 9M13 7l4 4" />
        <path d="M18 3v4M16 5h4M7 4v3M5.5 5.5h3M19 14v3M17.5 15.5h3" />
      </>
    ),
  },
];

export function designsLabel(count: number): string {
  return `${count} ${count === 1 ? "design" : "designs"}`;
}
