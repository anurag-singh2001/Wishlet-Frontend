import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui";
import { AdminShell } from "@/features/admin/components/shell/AdminShell";
import { AuthGate } from "@/features/auth/AuthGate";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <Suspense fallback={<Skeleton className="m-5 h-96" />}>
      <AuthGate>
        <AdminShell>{children}</AdminShell>
      </AuthGate>
    </Suspense>
  );
}
