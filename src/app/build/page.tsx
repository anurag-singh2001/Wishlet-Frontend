import React, { Suspense } from "react";
import { BuilderShell } from "@/features/builder/components/BuilderShell";
import { Skeleton } from "@/components/ui";
import { AuthGate } from "@/features/auth/AuthGate";
import { MakerWanted } from "@/features/builder/components/MakerWanted";

export const metadata = {
  title: "Create a Wish",
  description: "Create a personalized, beautiful occasion page in seconds.",
};

export default function BuildPage(): React.ReactElement {
  return (
    <main>
      <Suspense fallback={<Skeleton className="m-5 h-96" />}>
        <MakerWanted />
        <AuthGate>
          <BuilderShell />
        </AuthGate>
      </Suspense>
    </main>
  );
}
