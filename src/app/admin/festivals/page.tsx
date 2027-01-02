import React from "react";
import type { Metadata } from "next";
import { FestivalsScreen } from "@/features/admin/components/festivals/FestivalsScreen";

export const metadata: Metadata = { title: "Festivals | Admin" };

export default function AdminFestivalsPage(): React.ReactElement {
  return <FestivalsScreen />;
}
