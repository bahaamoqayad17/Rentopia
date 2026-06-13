"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getBranches } from "@/actions/branch-actions";

export function BranchCheckWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkBranches = async () => {
      // Skip check if already on branches page to avoid redirect loops
      if (pathname?.includes("/rental/branches")) {
        setIsChecking(false);
        return;
      }

      try {
        const branchesResult = await getBranches();

        // Check if tenant has any branches
        const hasBranches =
          branchesResult.success &&
          branchesResult.data &&
          Array.isArray(branchesResult.data) &&
          branchesResult.data.length > 0;

        // If no branches exist, redirect to branches page
        if (!hasBranches) {
          router.push("/rental/branches");
        }
      } catch (error) {
        console.error("Error checking branches:", error);
      } finally {
        setIsChecking(false);
      }
    };

    checkBranches();
  }, [pathname, router]);

  // Show loading state while checking (optional - can be removed if not needed)
  if (isChecking) {
    return null; // or return a loading spinner
  }

  return <>{children}</>;
}
