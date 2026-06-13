import { DashboardLayout } from "@/components/layout/DashboardLayout";
import React from "react";
import { BranchCheckWrapper } from "@/components/layout/BranchCheckWrapper";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <BranchCheckWrapper>
      <DashboardLayout>{children}</DashboardLayout>
    </BranchCheckWrapper>
  );
}
