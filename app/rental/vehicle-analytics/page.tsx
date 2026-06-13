import { getAllVehiclesPerformanceReport } from "@/actions/report-actions";
import { VehicleAnalyticsClient } from "./VehicleAnalyticsClient";

export default async function VehicleAnalyticsPage() {
  // Fetch data for all vehicles on the server
  const reportResult = await getAllVehiclesPerformanceReport();

  // Handle errors
  if (!reportResult.success || !reportResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">تحليل أداء السيارات</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const vehiclesPerformance = reportResult.data;

  // Pass data to client component
  return <VehicleAnalyticsClient vehiclesPerformance={vehiclesPerformance} />;
}
