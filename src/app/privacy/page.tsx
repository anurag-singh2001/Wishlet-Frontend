import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Wishlet counts, and what it leaves out.",
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "What we count",
    body: [
      "We count visits so we can see what works and fix what does not. Your browser keeps a random id for this. It is not your name or your account.",
      "With each visit we record where you came from (for example Instagram, Google or a shared wish), your country and state, the kind of device, whether you used the Android app, and the steps taken, such as choosing a design, sharing a wish or a photo that failed to upload. We also count when a wish is created, opened or reacted to.",
      "If a link has a campaign name, such as one from our Instagram posts, we record that too. We also record which wish was opened, as a scrambled code and not as its link.",
    ],
  },
  {
    title: "What we leave out",
    body: ["Messages and names are not part of this counting."],
  },
  {
    title: "How long we keep it",
    body: ["The records from our counting are deleted after 400 days."],
  },
  {
    title: "Google Analytics",
    body: [
      "We also use Google Analytics to measure visits. It uses cookies, and Google handles that data under its own privacy policy.",
    ],
  },
];

export default function PrivacyPage(): React.JSX.Element {
  return (
    <main className="safe-top safe-bottom mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-6 px-5 py-6">
      <Link href="/" className="inline-flex min-h-11 items-center self-start">
        <Logo size={34} className="font-display text-[22px] font-extrabold" />
      </Link>
      <h1 className="font-display text-[32px] font-extrabold text-ink">Privacy</h1>
      {SECTIONS.map((s) => (
        <section key={s.title} className="flex flex-col gap-2">
          <h2 className="font-display text-[20px] font-extrabold text-ink">{s.title}</h2>
          {s.body.map((p) => (
            <p key={p} className="text-[16px] leading-normal text-[#4B4766]">
              {p}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
}
