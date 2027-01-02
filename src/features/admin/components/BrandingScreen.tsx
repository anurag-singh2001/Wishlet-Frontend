"use client";

import React from "react";
import { useAdminConfig } from "../hooks/use-admin";
import { BrandingEditor } from "./BrandingEditor";
import { PageHeader } from "./shell/PageHeader";

export function BrandingScreen(): React.ReactElement {
  const { data } = useAdminConfig();
  return (
    <>
      <PageHeader
        title="Branding"
        subtitle="The app name, logo, colours and announcement banner."
      />
      {data && <BrandingEditor initial={data.branding} />}
    </>
  );
}
