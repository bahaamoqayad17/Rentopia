import { getDashboardStats } from "@/actions/dashboard-actions";
import { getVehiclesNeedingMaintenance } from "@/actions/maintenance-actions";
import { getDayEvents } from "@/actions/booking-actions";
import { DashboardClient } from "./DashboardClient";

export default async function Dashboard() {
  // Get today's date string
  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Fetch data on the server
  const [statsResult, maintenanceResult, todayEventsResult] = await Promise.all([
    getDashboardStats(),
    getVehiclesNeedingMaintenance(7),
    getDayEvents(todayString),
  ]);

  // Handle errors
  if (!statsResult.success || !statsResult.data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">لوحة التحكم</h1>
          <p className="text-muted-foreground">حدث خطأ في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const maintenanceVehicles = maintenanceResult.success
    ? maintenanceResult.data || { overdue: [], upcoming: [] }
    : { overdue: [], upcoming: [] };

  const todayEvents = todayEventsResult.success
    ? todayEventsResult.data || []
    : [];

  // Pass data to client component
  return (
    <DashboardClient
      stats={statsResult.data}
      maintenanceVehicles={maintenanceVehicles}
      initialEvents={JSON.parse(JSON.stringify(todayEvents))}
    />
  );
}
