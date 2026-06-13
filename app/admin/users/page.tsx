import { getUsers } from "@/actions/user-actions";
import { getBranches } from "@/actions/branch-actions";
import { getTenants } from "@/actions/tenant-actions";
import { UsersClient } from "./UsersClient";

export default async function UsersPage() {
  // Fetch data on the server
  const [usersResult, branchesResult, tenantsResult] = await Promise.all([
    getUsers(),
    getBranches(),
    getTenants(),
  ]);

  // Handle errors
  if (!usersResult.success || !usersResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة المستخدمين</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  // Serialize data
  const users = JSON.parse(JSON.stringify(usersResult.data));

  const branches =
    branchesResult.success && branchesResult.data
      ? JSON.parse(JSON.stringify(branchesResult.data)).map((b: any) => ({
          _id: b._id?.toString() || b._id,
          name: b.name,
          city: b.city,
        }))
      : [];

  const tenants =
    tenantsResult.success && tenantsResult.data
      ? JSON.parse(JSON.stringify(tenantsResult.data)).map((t: any) => ({
          _id: t._id?.toString() || t._id,
          name: t.name,
          email: t.email,
        }))
      : [];

  // Pass data to client component
  return <UsersClient users={users} branches={branches} tenants={tenants} />;
}
