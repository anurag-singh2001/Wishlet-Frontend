import Link from "next/link";
import { Button } from "@/components/ui";
import { QuickStartOccasions } from "@/features/site-config/components/QuickStartOccasions";
import { AppAccountRow } from "./AppAccountRow";
import { AppAdminRow } from "./AppAdminRow";
import { AppHeader } from "./AppHeader";
import { AppRecentWishes } from "./AppRecentWishes";

export default function AppHomePage(): React.JSX.Element {
  return (
    <main className="flex min-h-dvh flex-col bg-ground">
      <AppHeader />

      <div className="safe-bottom flex flex-col gap-3.5 p-5">
        <h2 className="text-[13px] font-bold uppercase tracking-[0.1em] text-muted">Quick start</h2>
        <QuickStartOccasions />
        <div className="mt-2 flex items-center justify-between">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.1em] text-muted">My wishes</h2>
          <Link href="/wishes" className="text-sm font-bold text-brand">
            See all
          </Link>
        </div>
        <AppRecentWishes />
        <Button href="/build" variant="secondary" fullWidth>
          Make another
        </Button>
        <AppAdminRow />
        <AppAccountRow />
        <Link
          href="/privacy"
          className="inline-flex min-h-11 items-center self-center px-3 text-sm text-muted underline"
        >
          Privacy
        </Link>
      </div>
    </main>
  );
}
