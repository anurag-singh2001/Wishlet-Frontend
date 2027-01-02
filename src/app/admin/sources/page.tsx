import React from "react";
import type { Metadata } from "next";
import { SourcesScreen } from "@/features/admin/components/sources/SourcesScreen";

export const metadata: Metadata = { title: "Where people come from | Admin" };

export default function AdminSourcesPage(): React.ReactElement {
  return <SourcesScreen />;
}
