import React from "react";
import type { Metadata } from "next";
import { LikesScreen } from "@/features/admin/components/likes/LikesScreen";

export const metadata: Metadata = { title: "What people like | Admin" };

export default function AdminLikesPage(): React.ReactElement {
  return <LikesScreen />;
}
