import { getBranches } from "@/actions/branch-actions";
import { getUsers } from "@/actions/user-actons";
import { BranchesClient } from "./BranchesClient";

export default async function BranchesPage() {
  // Fetch data on the server
  const [branchesResult, usersResult] = await Promise.all([
    getBranches(),
    getUsers(),
  ]);

  // Handle errors
  const branches = branchesResult.success
    ? ((branchesResult.data || []) as any[])
    : [];
  const users = usersResult.success ? ((usersResult.data || []) as any[]) : [];

  // Pass data to client component
  return <BranchesClient branches={branches as any} users={users as any} />;
}
