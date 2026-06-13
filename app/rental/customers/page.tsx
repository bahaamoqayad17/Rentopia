import { getCustomers, getCustomerStats } from "@/actions/customer-actions";
import { CustomersClient } from "./CustomersClient";

export default async function CustomersPage() {
  // Fetch data on the server
  const [customersResult, statsResult] = await Promise.all([
    getCustomers(),
    getCustomerStats(),
  ]);

  // Handle errors
  if (!customersResult.success || !customersResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">إدارة العملاء</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const customers = customersResult.data;
  const stats = statsResult.success
    ? statsResult.data || {
        total: 0,
        active: 0,
        blacklisted: 0,
        totalRevenue: 0,
      }
    : {
        total: customers.length,
        active: customers.filter((c: any) => !c.blacklisted).length,
        blacklisted: customers.filter((c: any) => c.blacklisted).length,
        totalRevenue: customers.reduce(
          (sum: number, c: any) => sum + (c.totalSpent || 0),
          0
        ),
      };

  // Pass data to client component
  return <CustomersClient customers={customers} stats={stats} />;
}
