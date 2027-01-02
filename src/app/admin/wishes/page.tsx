import React from "react";
import type { Metadata } from "next";
import { WishesScreen } from "@/features/admin/components/wishes/WishesScreen";

export const metadata: Metadata = { title: "Wishes and people | Admin" };

export default function AdminWishesPage(): React.ReactElement {
  return <WishesScreen />;
}
