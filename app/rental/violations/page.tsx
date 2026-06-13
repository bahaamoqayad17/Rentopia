import { getViolations, getViolationStats } from "@/actions/violation-actions";
import { ViolationsClient } from "./ViolationsClient";
import { getTenantId } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongo";
import Tenant from "@/models/Tenant";

export default async function ViolationsPage() {
  // Fetch data on the server
  const [violationsResult, statsResult] = await Promise.all([
    getViolations(),
    getViolationStats(),
  ]);

  // Fetch tenant information
  let tenantInfo = {
    name: "",
    phone: "",
    commercial_number: "",
  };

  try {
    const tenantId = await getTenantId();
    if (tenantId) {
      await connectToDatabase();
      const tenant = await Tenant.findById(tenantId)
        .select("name phone commercial_number")
        .lean();
      if (tenant) {
        tenantInfo = {
          name: tenant.name || "",
          phone: (tenant as any).phone || "",
          commercial_number: tenant.commercial_number || "",
        };
      }
    }
  } catch (error) {
    console.error("Error fetching tenant info:", error);
  }

  // Handle errors
  if (!violationsResult.success || !violationsResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة المخالفات</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const violations = violationsResult.data;
  const stats = statsResult.success
    ? statsResult.data || {
        total: 0,
        pending: 0,
        paid: 0,
        disputed: 0,
        totalFines: 0,
        paidFines: 0,
        pendingFines: 0,
      }
    : {
        total: violations.length,
        pending: violations.filter((v: any) => v.status === "pending").length,
        paid: violations.filter((v: any) => v.status === "paid").length,
        disputed: violations.filter((v: any) => v.status === "disputed").length,
        totalFines: violations.reduce(
          (sum: number, v: any) => sum + (v.fine || 0),
          0
        ),
        paidFines: violations
          .filter((v: any) => v.status === "paid")
          .reduce((sum: number, v: any) => sum + (v.fine || 0), 0),
        pendingFines: violations
          .filter((v: any) => v.status === "pending")
          .reduce((sum: number, v: any) => sum + (v.fine || 0), 0),
      };

  // Pass data to client component
  return (
    <ViolationsClient
      violations={JSON.parse(JSON.stringify(violations))}
      stats={JSON.parse(JSON.stringify(stats))}
      tenantInfo={tenantInfo}
    />
  );
}
