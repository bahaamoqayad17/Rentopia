import { getTenants } from "@/actions/tenant-actions";
import { TenantsClient } from "./TenantsClient";

export default async function TenantsPage() {
  // Fetch data on the server
  const tenantsResult = await getTenants();

  // Handle errors
  if (!tenantsResult.success || !tenantsResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة المكاتب</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  // Serialize the data to plain objects (convert ObjectIds and Dates to strings)
  const tenants = JSON.parse(JSON.stringify(tenantsResult.data));

  // Pass data to client component
  return <TenantsClient tenants={tenants} />;
}
