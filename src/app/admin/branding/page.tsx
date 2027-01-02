import React from "react";
import type { Metadata } from "next";
import { BrandingScreen } from "@/features/admin/components/BrandingScreen";

export const metadata: Metadata = { title: "Branding | Admin" };

export default function AdminBrandingPage(): React.ReactElement {
  return <BrandingScreen />;
}
