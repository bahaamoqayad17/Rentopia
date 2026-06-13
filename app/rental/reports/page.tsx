import { getDashboardReport } from "@/actions/report-actions";
import { ReportsClient } from "./ReportsClient";
import { Input } from "@/components/ui/input";

export default async function ReportsPage() {
  // Fetch data on the server
  const reportResult = await getDashboardReport();

  // Handle errors
  if (!reportResult.success || !reportResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">التقارير والتحليلات</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const dashboardReport = reportResult.data;

  // Pass data to client component
  return <ReportsClient dashboardReport={dashboardReport} />;
}
