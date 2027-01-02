import React from "react";
import type { Metadata } from "next";
import { JourneyScreen } from "@/features/admin/components/journey/JourneyScreen";

export const metadata: Metadata = { title: "Where people stop | Admin" };

export default function AdminJourneyPage(): React.ReactElement {
  return <JourneyScreen />;
}
